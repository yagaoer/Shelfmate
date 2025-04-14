from django.views.decorators.http import require_http_methods
from .errors import *

from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
import subprocess


import subprocess
import os
from . import paths




def init_ros_environment():

    command = f"source {paths.setup_path} && echo 'ROS environment initialized'"
    # 使用subprocess执行命令
    process = subprocess.Popen(command, shell=True, executable="/bin/bash", stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    stdout, stderr = process.communicate()
    if process.returncode == 0:
        print(stdout.decode())
    else:
        print(f"Error: {stderr.decode()}")



@require_http_methods(["POST"])
def start_basic_mapping(request):
    """
    Run mapping launch file
    """
    try:
        # 获取请求中的数据
        data = request.POST
        # 检查数据中是否包含'start'信号
        if 'start' in data:
            # 构建roslaunch命令
            # 假设'roslaunch shelfmate run.launch'位于catkin_ws工作空间的根目录下
            command = ['roslaunch', 'shelfmate', 'run.launch']
            # 使用subprocess.Popen启动roslaunch进程
            process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            stdout, stderr = process.communicate()
            print(stdout.decode())
            if process.returncode == 0:
                return JsonResponse({'status': 'success', 'message': 'ROS launch file executed successfully.'})
            else:
                return JsonResponse({'status': 'error', 'message': stderr.decode()})
        else:
            return JsonResponse({'status': 'error', 'message': 'No start signal received.'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})