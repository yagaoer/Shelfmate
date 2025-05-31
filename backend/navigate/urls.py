from django.urls import path
from . import views_basic_navigate
from . import views_waypoint

urlpatterns = [
    # path('init_grapping', views_basic_grapping.init_grapping),
    path('add_waypoint', views_waypoint.add_waypoint),     # 添加航点
    path('save_waypoints', views_waypoint.save_waypoints), # 保存所有航点
    path('get_waypoints', views_waypoint.get_waypoints),   # 获取所有航点
]
