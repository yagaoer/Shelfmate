from django.urls import path
from . import views

urlpatterns = [
    path('recognize-command', views.recognize_command, name='recognize_command'),
] 