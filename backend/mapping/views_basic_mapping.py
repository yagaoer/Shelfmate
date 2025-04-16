from django.views.decorators.http import require_http_methods
from .errors import *

from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
import subprocess


import subprocess
import os
from . import paths
from . import commands
from django.views.decorators.csrf import csrf_exempt




def init_ros_environment():

    def run_setup():
        process = subprocess.Popen(commands.SETUP_ROS_ENVS, shell=True, executable="/bin/bash", stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        stdout, stderr = process.communicate()
        if process.returncode == 0:
            print(stdout.decode())
            return True
        else:
            print(f"Error: {stderr.decode()}")
            return False
        
    fail_time = 0
    while not run_setup():
        fail_time += 1
        print(f"Time {fail_time}: Failed to run setup, retrying...")

        if fail_time >= 5:
            return False

    return True

@csrf_exempt
@require_http_methods(["POST"])
def start_basic_mapping(request):
    """
    Run mapping launch file
    """
    if not init_ros_environment():
        return JsonResponse({'status': 500, 'error': 'Failed to initialize ROS environment'})
    try:
        data = request.POST
        if 'start' in data:
            process = subprocess.Popen(commands.START_BASIC_MAPPING, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            stdout, stderr = process.communicate()
            print(stdout.decode())
            if process.returncode == 0:
                return JsonResponse({'status':  200, 'message': 'ROS launch file executed successfully.'})
            else:
                return JsonResponse({'status': 401, 'message': stderr.decode()})
        else:
            return JsonResponse({'status': 410, 'message': 'No start signal received.'})
    except Exception as e:
        return JsonResponse({'status': 411, 'message': str(e)})
    
@csrf_exempt
@require_http_methods(["POST"])
def stop_basic_mapping(request):
    """
    停止 mapping 节点，并执行 map_saver 保存地图
    """
    if not init_ros_environment():
        return JsonResponse({'status': 500, 'error': 'Failed to initialize ROS environment'})

    try:
        data = request.POST
        if 'stop' in data:
            # Step 1：杀掉建图节点 /sm/mapping
            kill_process = subprocess.Popen(commands.KILL_BASIC_MAPPING_NODE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            kill_stdout, kill_stderr = kill_process.communicate()
            print(kill_stdout.decode())

            if kill_process.returncode != 0:
                return JsonResponse({'status': 401, 'message': 'Failed to kill /sm/mapping: ' + kill_stderr.decode()})

            # Step 2：执行 map_saver 保存地图（默认当前路径）
            save_process = subprocess.Popen(commands.SAVE_MAP, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            save_stdout, save_stderr = save_process.communicate()
            print(save_stdout.decode())

            if save_process.returncode == 0:
                return JsonResponse({'status': 200, 'message': 'Map saved successfully.'})
            else:
                return JsonResponse({'status': 402, 'message': 'Failed to save map: ' + save_stderr.decode()})
        else:
            return JsonResponse({'status': 410, 'message': 'No stop signal received.'})
    except Exception as e:
        return JsonResponse({'status': 411, 'message': str(e)})