"""
URL patterns for converter API
"""
from django.urls import path
from . import views

urlpatterns = [
    # Conversion endpoints
    path('convert/text/', views.convert_text, name='convert_text'),
    path('convert/file/', views.convert_file, name='convert_file'),
    
    # PDF generation
    path('generate/pdf/', views.generate_pdf, name='generate_pdf'),
    path('download/tex/', views.download_tex, name='download_tex'),
    
    # Utility endpoints
    path('status/', views.check_status, name='check_status'),
    path('templates/', views.get_templates, name='get_templates'),
    path('preview/', views.preview_latex, name='preview_latex'),
]
