from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from catalog.models import Category, Product, Review
from operations.models import DepartmentReport, Notification, Task
from orders.models import Order, OrderItem

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed THALA KINGDOM demo accounts, 8 categories, realistic products, tasks, and sample order.'

    def handle(self, *args, **options):
        self.stdout.write('Seeding THALA KINGDOM data...')

        # 1. Demo Accounts (6 Roles)
        demo_users = [
            ('ceo', 'ceo@thalakingdom.in', 'Mahendra', 'Singh', 'CEO', 'Executive', 250000),
            ('manager', 'manager@thalakingdom.in', 'Vikram', 'Rathore', 'MANAGER', 'Operations', 110000),
            ('asst_manager', 'asst@thalakingdom.in', 'Ananya', 'Sharma', 'ASSISTANT_MANAGER', 'Operations', 75000),
            ('head', 'head@thalakingdom.in', 'Rohan', 'Kapoor', 'HEAD', 'Cricket & Footwear', 60000),
            ('staff', 'staff@thalakingdom.in', 'Karthik', 'Nair', 'STAFF', 'Fulfillment', 32000),
            ('customer', 'customer@thalakingdom.in', 'Arjun', 'Mehta', 'CUSTOMER', '', 0),
        ]
        users = {}
        for username, email, first, last, role, dept, salary in demo_users:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'first_name': first,
                    'last_name': last,
                    'role': role,
                    'department': dept,
                    'phone': '+91 9876543210',
                    'address': '42, MG Road, Indiranagar',
                    'city': 'Bengaluru',
                    'state': 'Karnataka',
                    'pincode': '560038',
                    'salary_inr': Decimal(str(salary)),
                },
            )
            if created:
                user.set_password('Thala@123')
                user.save()
            users[role] = user

        # 2. 8 Sports Categories
        categories_data = [
            ('Cricket', 'cricket', 'Pro-grade English Willow bats, leather balls & protective gear', 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&q=80', 1),
            ('Football', 'football', 'FIFA-quality match balls, studs & training kits', 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80', 2),
            ('Basketball', 'basketball', 'Indoor/outdoor composite leather basketballs & hoops', 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80', 3),
            ('Badminton', 'badminton', 'Carbon-fiber rackets, feather shuttlecocks & grip tapes', 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&q=80', 4),
            ('Gym Equipment', 'gym-equipment', 'Hex dumbbells, Olympic barbells, kettlebells & benches', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80', 5),
            ('Sportswear', 'sportswear', 'Moisture-wicking compression jerseys, shorts & tracksuits', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', 6),
            ('Shoes', 'shoes', 'High-traction turf, court & running performance footwear', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', 7),
            ('Sports Accessories', 'sports-accessories', 'Duffel bags, smart bottles, wrist bands & shin guards', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80', 8),
        ]
        cats = {}
        for name, slug, desc, img, order in categories_data:
            cat, _ = Category.objects.get_or_create(
                slug=slug,
                defaults={'name': name, 'description': desc, 'image_url': img, 'display_order': order},
            )
            cats[slug] = cat

        # 3. Realistic Products (INR)
        products_data = [
            ('cricket', 'Thala Sovereign Grade-1 English Willow Bat', 'thala-sovereign-willow-bat', 'TK-CRK-001', 18999, 15999, 9500, 24, True, ['SH', 'LH'], 'https://images.unsplash.com/photo-1589801258579-18e091f4ca26?w=900&q=80', 'Handcrafted Grade-1 English Willow with 9+ straight grains, thick edges, and supreme sweet spot.'),
            ('cricket', 'Thala Pro Tour Leather Cricket Ball (Pack of 2)', 'thala-pro-leather-ball', 'TK-CRK-002', 2499, 1999, 950, 60, False, ['Standard'], 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=900&q=80', '4-piece alum-tanned match-grade leather ball with prominent hand-stitched seam.'),
            ('football', 'Thala Apex FIFA Pro Match Football', 'thala-apex-match-football', 'TK-FTB-001', 4499, 3799, 1800, 35, True, ['Size 5', 'Size 4'], 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=900&q=80', 'Thermally bonded seamless PU surface for true flight and zero water absorption.'),
            ('football', 'Thala Striker Carbon Shin Guards', 'thala-striker-shin-guards', 'TK-FTB-002', 1499, 1199, 550, 45, False, ['M', 'L'], 'https://images.pexels.com/photos/3621104/pexels-photo-3621104.jpeg?auto=compress&cs=tinysrgb&w=900', 'Lightweight carbon-composite shell with EVA impact-absorbing backing.'),
            ('basketball', 'Thala Dynasty Official Composite Basketball', 'thala-dynasty-basketball', 'TK-BSK-001', 3499, 2899, 1400, 30, True, ['Size 7', 'Size 6'], 'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=900&q=80', 'Deep-channel microfiber composite leather for elite indoor & outdoor grip.'),
            ('basketball', 'Thala Slam Pro Breakaway Rim & Net', 'thala-slam-breakaway-rim', 'TK-BSK-002', 6999, 5999, 3200, 12, False, ['18 inch'], 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=900&q=80', 'Heavy-duty solid steel breakaway rim with all-weather nylon net.'),
            ('badminton', 'Thala AeroCarbon 9000 Badminton Racket', 'thala-aerocarbon-9000-racket', 'TK-BDM-001', 7999, 6499, 3400, 22, True, ['3U-G5', '4U-G5'], 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=900&q=80', 'High-modulus Japanese graphite frame engineered for explosive smash speed.'),
            ('badminton', 'Thala FeatherPro Goose Shuttlecocks (12-Tube)', 'thala-featherpro-shuttles', 'TK-BDM-002', 1899, 1599, 800, 50, False, ['Speed 77'], 'https://images.pexels.com/photos/3660204/pexels-photo-3660204.jpeg?auto=compress&cs=tinysrgb&w=900', 'Tournament-grade duck/goose feather shuttlecocks with natural cork base.'),
            ('gym-equipment', 'Thala Titan Hex Rubber Dumbbell Pair (2x15kg)', 'thala-titan-hex-dumbbells-15kg', 'TK-GYM-001', 8999, 7499, 4100, 18, True, ['15kg Pair'], 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900&q=80', 'Anti-roll hexagonal virgin rubber dumbbells with knurled chrome handles.'),
            ('gym-equipment', 'Thala IronCore Adjustable Weight Bench', 'thala-ironcore-weight-bench', 'TK-GYM-002', 14999, 12499, 6800, 8, False, ['Standard'], 'https://images.pexels.com/photos/3837757/pexels-photo-3837757.jpeg?auto=compress&cs=tinysrgb&w=900', '7-position heavy-gauge steel frame supporting up to 350kg load.'),
            ('sportswear', 'Thala Stealth Compression Pro Jersey', 'thala-stealth-compression-jersey', 'TK-SPW-001', 2199, 1699, 750, 70, True, ['S', 'M', 'L', 'XL'], 'https://images.pexels.com/photos/2294361/pexels-photo-2294361.jpeg?auto=compress&cs=tinysrgb&w=900', '4-way stretch AeroDry fabric with laser-cut ventilation zones.'),
            ('sportswear', 'Thala GoldLine Training Tracksuit', 'thala-goldline-tracksuit', 'TK-SPW-002', 4999, 3999, 1900, 32, False, ['M', 'L', 'XL'], 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&q=80', 'Signature black & gold athletic tracksuit with zippered pockets.'),
            ('shoes', 'Thala Velocity Carbon Running Shoes', 'thala-velocity-running-shoes', 'TK-SHO-001', 9999, 8499, 4200, 26, True, ['UK 7', 'UK 8', 'UK 9', 'UK 10'], 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80', 'Nitrogen-infused midsole with carbon-plate propulsion for marathon pace.'),
            ('shoes', 'Thala TurfMaster Cricket & Football Studs', 'thala-turfmaster-studs', 'TK-SHO-002', 6499, 5499, 2700, 19, False, ['UK 7', 'UK 8', 'UK 9', 'UK 10'], 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=900&q=80', 'Multi-directional TPU outsole engineered for explosive turf grip.'),
            ('sports-accessories', 'Thala Kingdom 45L Pro Kit Duffel Bag', 'thala-kingdom-duffel-bag', 'TK-ACC-001', 3999, 3299, 1500, 40, True, ['45L'], 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=80', 'Water-resistant ballistic nylon with dedicated ventilated shoe compartment.'),
            ('sports-accessories', 'Thala HydroGold Insulated Flask (1L)', 'thala-hydrogold-flask', 'TK-ACC-002', 1299, 999, 420, 90, False, ['1 Litre'], 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=900&q=80', 'Double-wall vacuum insulated stainless steel bottle — 24h cold retention.'),
        ]

        products = []
        for cat_slug, name, slug, sku, price, disc, cost, stock, feat, sizes, img, desc in products_data:
            prod, _ = Product.objects.get_or_create(
                slug=slug,
                defaults={
                    'category': cats[cat_slug],
                    'name': name,
                    'sku': sku,
                    'price_inr': Decimal(str(price)),
                    'discount_price_inr': Decimal(str(disc)),
                    'cost_price_inr': Decimal(str(cost)),
                    'stock': stock,
                    'is_featured': feat,
                    'sizes': sizes,
                    'image_url': img,
                    'gallery_urls': [img],
                    'description': desc,
                    'specs': {'Warranty': '1 Year Official', 'Origin': 'India / Pro Series'},
                },
            )
            products.append(prod)

        # 4. Sample Review
        if products:
            Review.objects.get_or_create(
                product=products[0],
                user=users['CUSTOMER'],
                defaults={
                    'rating': 5,
                    'title': 'Absolute Beast of a Bat!',
                    'comment': 'Balance and ping are unreal. Worth every rupee!',
                },
            )

        # 5. Sample Order
        if not Order.objects.exists() and products:
            order = Order.objects.create(
                customer=users['CUSTOMER'],
                status=Order.Status.CONFIRMED,
                payment_method=Order.PaymentMethod.RAZORPAY,
                payment_status=Order.PaymentStatus.PAID,
                razorpay_order_id='order_demo_tk001',
                razorpay_payment_id='pay_demo_tk001',
                subtotal_inr=Decimal('15999.00'),
                gst_inr=Decimal('2879.82'),
                shipping_inr=Decimal('0.00'),
                total_inr=Decimal('18878.82'),
                shipping_name='Arjun Mehta',
                shipping_phone='+91 9876543210',
                shipping_address='42, MG Road, Indiranagar',
                shipping_city='Bengaluru',
                shipping_state='Karnataka',
                shipping_pincode='560038',
                tracking_history=[
                    {
                        'status': 'CONFIRMED',
                        'note': 'Payment verified via Razorpay',
                        'timestamp': timezone.now().isoformat(),
                    }
                ],
            )
            OrderItem.objects.create(
                order=order,
                product=products[0],
                product_name=products[0].name,
                size='SH',
                quantity=1,
                unit_price_inr=products[0].effective_price_inr,
                line_total_inr=products[0].effective_price_inr,
            )

        # 6. Sample Tasks, Report, Notification
        if not Task.objects.exists():
            Task.objects.create(
                title='Audit Cricket & Footwear Inventory',
                description='Verify physical stock counts for Grade-1 bats and Velocity running shoes.',
                department='Cricket & Footwear',
                assigned_by=users['HEAD'],
                assigned_to=users['STAFF'],
                status=Task.Status.IN_PROGRESS,
                priority=Task.Priority.HIGH,
            )
            DepartmentReport.objects.create(
                department='Cricket & Footwear',
                submitted_by=users['HEAD'],
                title='Weekly Department Performance',
                summary='Cricket bat sales up 24% week-over-week. Zero fulfillment delays.',
                metrics={'fulfillment_rate': '99.2%', 'top_sku': 'TK-CRK-001'},
            )
            Notification.objects.create(
                user=users['STAFF'],
                title='Welcome to Thala Kingdom',
                message='You have 1 high-priority inventory audit task.',
            )

        self.stdout.write(self.style.SUCCESS('Successfully seeded THALA KINGDOM database!'))
