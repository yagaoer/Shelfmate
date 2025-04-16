from django.urls import path
from . import views_basic_mapping

urlpatterns = [
    path('start_basic_mapping', views_basic_mapping.start_basic_mapping, name='start_basic_mapping'),
    path('stop_basic_mapping', views_basic_mapping.stop_basic_mapping, name='stop_basic_mapping'),
    
]