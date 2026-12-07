from django.urls import path
from .views import (
    CategoryListView,
    ProductDetailView,
    ProductListCreateView,
    ProductStockUpdateView,
    ReviewCreateView,
    WishlistView,
)

urlpatterns = [
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('products/', ProductListCreateView.as_view(), name='product-list'),
    path('products/<slug:slug>/', ProductDetailView.as_view(), name='product-detail'),
    path('products/<int:pk>/stock/', ProductStockUpdateView.as_view(), name='product-stock-update'),
    path('products/<int:pk>/reviews/', ReviewCreateView.as_view(), name='product-review-create'),
    path('wishlist/', WishlistView.as_view(), name='wishlist'),
]
