import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'thala_kingdom.settings')

application = get_wsgi_application()

# Auto-migrate and seed on startup if database is empty (for Render free tier)
try:
    from django.core.management import call_command
    from django.db import connection
    if 'accounts_user' not in connection.introspection.table_names():
        call_command('migrate', interactive=False)
        call_command('seed_data')
except Exception:
    pass
