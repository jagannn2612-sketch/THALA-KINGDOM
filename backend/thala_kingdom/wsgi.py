import os
import sys
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'thala_kingdom.settings')

application = get_wsgi_application()

# Auto-migrate and seed on startup if database tables are missing
try:
    from django.core.management import call_command
    from django.db import connection
    if 'catalog_product' not in connection.introspection.table_names():
        call_command('migrate', interactive=False)
        call_command('seed_data')
except Exception as exc:
    print(f"WSGI auto-migrate error: {exc}", file=sys.stderr)
