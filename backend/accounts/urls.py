from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomerListView,
    EmployeeDetailView,
    EmployeeListCreateView,
    LoginView,
    ProfileView,
    RegisterView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='auth-register'),
    path('login/', LoginView.as_view(), name='auth-login'),
    path('refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('profile/', ProfileView.as_view(), name='auth-profile'),
    path('employees/', EmployeeListCreateView.as_view(), name='employee-list-create'),
    path('employees/<int:pk>/', EmployeeDetailView.as_view(), name='employee-detail'),
    path('customers/', CustomerListView.as_view(), name='customer-list'),
]
