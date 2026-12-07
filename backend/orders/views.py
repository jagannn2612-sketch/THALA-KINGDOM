import hashlib
import hmac
from decimal import Decimal
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsStaffOrAbove
from catalog.models import Product
from .models import Order, OrderItem
from .serializers import OrderSerializer


class CheckoutView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    @transaction.atomic
    def post(self, request):
        items_data = request.data.get('items', [])
        payment_method = request.data.get('payment_method', 'COD')
        shipping = request.data.get('shipping', {})

        if not items_data:
            return Response({'detail': 'Cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        required_fields = ('name', 'phone', 'address', 'city', 'state', 'pincode')
        for field in required_fields:
            if not str(shipping.get(field, '')).strip():
                return Response(
                    {'detail': f'Shipping {field} is required.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        subtotal = Decimal('0.00')
        order_items_to_create = []

        for entry in items_data:
            product_id = entry.get('product_id')
            qty = int(entry.get('quantity', 1))
            size = str(entry.get('size', ''))
            if qty <= 0:
                return Response({'detail': 'Quantity must be positive.'}, status=status.HTTP_400_BAD_REQUEST)

            try:
                product = Product.objects.select_for_update().get(pk=product_id, is_active=True)
            except Product.DoesNotExist:
                return Response({'detail': f'Product {product_id} not found.'}, status=status.HTTP_404_NOT_FOUND)

            if product.stock < qty:
                return Response(
                    {'detail': f'Insufficient stock for {product.name}. Available: {product.stock}'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            unit_price = product.effective_price_inr
            line_total = unit_price * qty
            subtotal += line_total

            product.stock -= qty
            product.save(update_fields=['stock', 'updated_at'])

            order_items_to_create.append(
                OrderItem(
                    product=product,
                    product_name=product.name,
                    size=size,
                    quantity=qty,
                    unit_price_inr=unit_price,
                    line_total_inr=line_total,
                )
            )

        gst = (subtotal * Decimal('0.18')).quantize(Decimal('0.01'))
        shipping_fee = Decimal('0.00') if subtotal >= Decimal('2999.00') else Decimal('149.00')
        total = subtotal + gst + shipping_fee

        now_iso = timezone.now().isoformat()
        initial_status = Order.Status.CONFIRMED if payment_method == 'COD' else Order.Status.PENDING
        tracking = [
            {
                'status': initial_status,
                'note': 'Order placed via Cash on Delivery' if payment_method == 'COD' else 'Awaiting Razorpay payment',
                'timestamp': now_iso,
            }
        ]

        order = Order.objects.create(
            customer=request.user,
            status=initial_status,
            payment_method=payment_method,
            payment_status=Order.PaymentStatus.PENDING,
            subtotal_inr=subtotal,
            gst_inr=gst,
            shipping_inr=shipping_fee,
            total_inr=total,
            shipping_name=shipping['name'],
            shipping_phone=shipping['phone'],
            shipping_address=shipping['address'],
            shipping_city=shipping['city'],
            shipping_state=shipping['state'],
            shipping_pincode=shipping['pincode'],
            tracking_history=tracking,
        )

        for oi in order_items_to_create:
            oi.order = order
        OrderItem.objects.bulk_create(order_items_to_create)

        razorpay_payload = None
        if payment_method == Order.PaymentMethod.RAZORPAY:
            amount_paise = int(total * 100)
            if settings.RAZORPAY_MOCK_MODE:
                rzp_order_id = f"order_mock_{order.order_number}"
            else:
                import razorpay
                client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
                rzp_order = client.order.create(
                    {'amount': amount_paise, 'currency': 'INR', 'receipt': order.order_number}
                )
                rzp_order_id = rzp_order['id']
            order.razorpay_order_id = rzp_order_id
            order.save(update_fields=['razorpay_order_id'])
            razorpay_payload = {
                'key_id': settings.RAZORPAY_KEY_ID,
                'razorpay_order_id': rzp_order_id,
                'amount': amount_paise,
                'currency': 'INR',
                'mock_mode': settings.RAZORPAY_MOCK_MODE,
            }

        return Response(
            {'order': OrderSerializer(order).data, 'razorpay': razorpay_payload},
            status=status.HTTP_201_CREATED,
        )


class VerifyRazorpayPaymentView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        order_id = request.data.get('order_id')
        rzp_order_id = request.data.get('razorpay_order_id', '')
        rzp_payment_id = request.data.get('razorpay_payment_id', '')
        rzp_signature = request.data.get('razorpay_signature', '')

        try:
            order = Order.objects.get(pk=order_id, customer=request.user)
        except Order.DoesNotExist:
            return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not settings.RAZORPAY_MOCK_MODE:
            body = f"{rzp_order_id}|{rzp_payment_id}".encode('utf-8')
            expected = hmac.new(
                settings.RAZORPAY_KEY_SECRET.encode('utf-8'), body, hashlib.sha256
            ).hexdigest()
            if not hmac.compare_digest(expected, rzp_signature):
                order.payment_status = Order.PaymentStatus.FAILED
                order.save(update_fields=['payment_status'])
                return Response({'detail': 'Payment signature verification failed.'}, status=status.HTTP_400_BAD_REQUEST)

        order.razorpay_payment_id = rzp_payment_id or f"pay_mock_{order.order_number}"
        order.payment_status = Order.PaymentStatus.PAID
        order.status = Order.Status.CONFIRMED
        history = list(order.tracking_history or [])
        history.append(
            {
                'status': Order.Status.CONFIRMED,
                'note': f'Payment verified ({order.razorpay_payment_id})',
                'timestamp': timezone.now().isoformat(),
            }
        )
        order.tracking_history = history
        order.save()
        return Response(OrderSerializer(order).data)


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.prefetch_related('items', 'items__product').select_related('customer')
        if user.role == 'CUSTOMER':
            return qs.filter(customer=user)
        return qs


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.prefetch_related('items', 'items__product').select_related('customer')
        if user.role == 'CUSTOMER':
            return qs.filter(customer=user)
        return qs


class OrderStatusUpdateView(APIView):
    permission_classes = (IsStaffOrAbove,)

    def patch(self, request, pk):
        try:
            order = Order.objects.get(pk=pk)
        except Order.DoesNotExist:
            return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        note = request.data.get('note', f'Status updated to {new_status} by {request.user.username}')
        if new_status not in dict(Order.Status.choices):
            return Response({'detail': 'Invalid order status.'}, status=status.HTTP_400_BAD_REQUEST)

        order.status = new_status
        if new_status == Order.Status.DELIVERED and order.payment_method == Order.PaymentMethod.COD:
            order.payment_status = Order.PaymentStatus.PAID

        history = list(order.tracking_history or [])
        history.append(
            {
                'status': new_status,
                'note': note,
                'timestamp': timezone.now().isoformat(),
            }
        )
        order.tracking_history = history
        order.save()
        return Response(OrderSerializer(order).data)


class OrderInvoiceView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, pk):
        try:
            order = Order.objects.prefetch_related('items').get(pk=pk)
        except Order.DoesNotExist:
            return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        if request.user.role == 'CUSTOMER' and order.customer != request.user:
            return Response({'detail': 'Forbidden.'}, status=status.HTTP_403_FORBIDDEN)

        return Response(
            {
                'brand': 'THALA KINGDOM – RULE THE GAME',
                'gstin': '29AABCT1234F1Z5',
                'invoice_number': f"INV-{order.order_number}",
                'order': OrderSerializer(order).data,
            }
        )
