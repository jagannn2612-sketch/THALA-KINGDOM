from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsManagerOrAbove, IsStaffOrAbove
from .models import Category, Product, Review, Wishlist
from .serializers import (
    CategorySerializer,
    ProductSerializer,
    ReviewSerializer,
    WishlistSerializer,
)


class CategoryListView(generics.ListCreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)

    def perform_create(self, serializer):
        if self.request.user.role not in ('CEO', 'MANAGER'):
            raise PermissionDenied('Only CEO or Manager can create categories.')
        serializer.save()


class ProductListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductSerializer
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)

    def get_queryset(self):
        qs = Product.objects.select_related('category').prefetch_related('reviews')
        if not (self.request.user.is_authenticated and self.request.user.role != 'CUSTOMER'):
            qs = qs.filter(is_active=True)

        search = self.request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(brand__icontains=search)
                | Q(category__name__icontains=search)
            )

        category = self.request.query_params.get('category', '').strip()
        if category and category != 'all':
            qs = qs.filter(category__slug=category)

        featured = self.request.query_params.get('featured', '').lower()
        if featured == 'true':
            qs = qs.filter(is_featured=True)

        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            qs = qs.filter(price_inr__gte=min_price)
        if max_price:
            qs = qs.filter(price_inr__lte=max_price)

        sort = self.request.query_params.get('sort', '')
        if sort == 'price_asc':
            qs = qs.order_by('price_inr')
        elif sort == 'price_desc':
            qs = qs.order_by('-price_inr')
        elif sort == 'newest':
            qs = qs.order_by('-created_at')
        return qs

    def perform_create(self, serializer):
        if self.request.user.role not in ('CEO', 'MANAGER'):
            raise PermissionDenied('Only CEO or Manager can add products.')
        serializer.save()


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.select_related('category').prefetch_related('reviews')
    serializer_class = ProductSerializer
    lookup_field = 'slug'
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)

    def perform_update(self, serializer):
        if self.request.user.role not in ('CEO', 'MANAGER', 'ASSISTANT_MANAGER'):
            raise PermissionDenied('Insufficient permissions to update product.')
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role not in ('CEO', 'MANAGER'):
            raise PermissionDenied('Only CEO or Manager can delete products.')
        instance.delete()


class ProductStockUpdateView(APIView):
    permission_classes = (IsStaffOrAbove,)

    def patch(self, request, pk):
        try:
            product = Product.objects.get(pk=pk)
        except Product.DoesNotExist:
            return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)
        stock = request.data.get('stock')
        if stock is None or int(stock) < 0:
            return Response({'detail': 'Valid non-negative stock is required.'}, status=status.HTTP_400_BAD_REQUEST)
        product.stock = int(stock)
        product.save(update_fields=['stock', 'updated_at'])
        return Response(ProductSerializer(product).data)


class ReviewCreateView(generics.CreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def perform_create(self, serializer):
        product = Product.objects.get(pk=self.kwargs['pk'])
        Review.objects.filter(product=product, user=self.request.user).delete()
        serializer.save(product=product, user=self.request.user)


class WishlistView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        items = Wishlist.objects.filter(user=request.user).select_related('product', 'product__category')
        return Response(WishlistSerializer(items, many=True).data)

    def post(self, request):
        product_id = request.data.get('product')
        if not product_id:
            return Response({'detail': 'Product ID is required.'}, status=status.HTTP_400_BAD_REQUEST)
        item, created = Wishlist.objects.get_or_create(user=request.user, product_id=product_id)
        if not created:
            item.delete()
            return Response({'removed': True, 'product': product_id})
        return Response(WishlistSerializer(item).data, status=status.HTTP_201_CREATED)
