"""
WSGI config for latex_converter project.
"""
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'latex_converter.settings')
application = get_wsgi_application()
