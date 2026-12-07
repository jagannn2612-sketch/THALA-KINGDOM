from decimal import Decimal
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from catalog.models import Category, Product

User = get_user_model()


class ThalaKingdomTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.customer = User.objects.create_user(
            username='cust1', password='Password@123', role='CUSTOMER'
        )
        self.staff = User.objects.create_user(
            username='staff1', password='Password@123', role='STAFF'
        )
        self.ceo = User.objects.create_user(
            username='ceo1', password='Password@123', role='CEO'
        )
        self.category = Category.objects.create(name='Cricket', slug='cricket')
        self.product = Product.objects.create(
            category=self.category,
            name='Pro Bat',
            slug='pro-bat',
            sku='TK-TEST-01',
            description='Grade 1 Willow',
            price_inr=Decimal('10000.00'),
            cost_price_inr=Decimal('5000.00'),
            stock=10,
            image_url='https://example.com/bat.jpg',
        )

    def test_customer_cannot_access_analytics(self):
        self.client.force_authenticate(user=self.customer)
        res = self.client.get('/api/analytics/summary/')
        self.assertEqual(res.status_code, 403)

    def test_ceo_can_access_analytics(self):
        self.client.force_authenticate(user=self.ceo)
        res = self.client.get('/api/analytics/summary/')
        self.assertEqual(res.status_code, 200)
        self.assertIn('total_revenue_inr', res.data)

    def test_cod_checkout_deducts_stock_and_generates_invoice(self):
        self.client.force_authenticate(user=self.customer)
        res = self.client.post(
            '/api/orders/checkout/',
            {
                'items': [{'product_id': self.product.id, 'quantity': 2, 'size': 'SH'}],
                'payment_method': 'COD',
                'shipping': {
                    'name': 'Arjun',
                    'phone': '9876543210',
                    'address': 'MG Road',
                    'city': 'Bengaluru',
                    'state': 'Karnataka',
                    'pincode': '560001',
                },
            },
            format='json',
        )
        self.assertEqual(res.status_code, 201)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 8)

        order_id = res.data['order']['id']
        inv_res = self.client.get(f'/api/orders/{order_id}/invoice/')
        self.assertEqual(inv_res.status_code, 200)
        self.assertEqual(inv_res.data['brand'], 'THALA KINGDOM – RULE THE GAME')
