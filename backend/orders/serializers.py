from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    image_url = serializers.CharField(source='product.image_url', read_only=True)

    class Meta:
        model = OrderItem
        fields = (
            'id', 'product', 'product_name', 'image_url',
            'size', 'quantity', 'unit_price_inr', 'line_total_inr',
        )


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    customer_username = serializers.CharField(source='customer.username', read_only=True)
    customer_email = serializers.CharField(source='customer.email', read_only=True)

    class Meta:
        model = Order
        fields = (
            'id', 'order_number', 'customer', 'customer_username', 'customer_email',
            'status', 'payment_method', 'payment_status',
            'razorpay_order_id', 'razorpay_payment_id',
            'subtotal_inr', 'gst_inr', 'shipping_inr', 'total_inr',
            'shipping_name', 'shipping_phone', 'shipping_address',
            'shipping_city', 'shipping_state', 'shipping_pincode',
            'tracking_history', 'items', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'order_number', 'customer', 'created_at', 'updated_at')
