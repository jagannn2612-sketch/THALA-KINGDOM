from django.urls import path
from .views import (
    CheckoutView,
    OrderDetailView,
    OrderInvoiceView,
    OrderListView,
    OrderStatusUpdateView,
    VerifyRazorpayPaymentView,
)

urlpatterns = [
    path('checkout/', CheckoutView.as_view(), name='order-checkout'),
    path('verify-payment/', VerifyRazorpayPaymentView.as_view(), name='order-verify-payment'),
    path('', OrderListView.as_view(), name='order-list'),
    path('<int:pk>/', OrderDetailView.as_view(), name='order-detail'),
    path('<int:pk>/status/', OrderStatusUpdateView.as_view(), name='order-status-update'),
    path('<int:pk>/invoice/', OrderInvoiceView.as_view(), name='order-invoice'),
]
