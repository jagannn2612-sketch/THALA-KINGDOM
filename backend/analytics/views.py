from decimal import Decimal
from django.contrib.auth import get_user_model
from django.db.models import Sum
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsStaffOrAbove
from catalog.models import Category, Product
from operations.models import Task
from orders.models import Order, OrderItem

User = get_user_model()


class DashboardAnalyticsView(APIView):
    permission_classes = (IsStaffOrAbove,)

    def get(self, request):
        orders = Order.objects.exclude(status=Order.Status.CANCELLED)
        total_revenue = orders.aggregate(total=Sum('total_inr'))['total'] or Decimal('0.00')
        total_orders = orders.count()
        pending_orders = orders.filter(status__in=['PENDING', 'CONFIRMED', 'PACKED']).count()

        # Estimate profit from order items (selling price - cost price)
        total_cost = Decimal('0.00')
        for item in OrderItem.objects.select_related('product').filter(order__in=orders):
            total_cost += item.product.cost_price_inr * item.quantity
        estimated_profit = max(Decimal('0.00'), total_revenue - total_cost)

        low_stock_products = list(
            Product.objects.filter(stock__lte=10, is_active=True)
            .values('id', 'name', 'sku', 'stock', 'price_inr')[:10]
        )

        category_sales = []
        for cat in Category.objects.all():
            cat_rev = (
                OrderItem.objects.filter(product__category=cat, order__in=orders)
                .aggregate(total=Sum('line_total_inr'))['total']
                or Decimal('0.00')
            )
            category_sales.append({'name': cat.name, 'revenue': float(cat_rev)})

        return Response(
            {
                'total_revenue_inr': float(total_revenue),
                'estimated_profit_inr': float(estimated_profit),
                'total_orders': total_orders,
                'pending_orders': pending_orders,
                'total_products': Product.objects.filter(is_active=True).count(),
                'low_stock_count': Product.objects.filter(stock__lte=10, is_active=True).count(),
                'low_stock_products': low_stock_products,
                'total_customers': User.objects.filter(role='CUSTOMER').count(),
                'total_employees': User.objects.exclude(role='CUSTOMER').count(),
                'open_tasks': Task.objects.exclude(status='COMPLETED').count(),
                'category_sales': category_sales,
            }
        )
