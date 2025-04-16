import json
import subprocess
import threading
import os
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from concurrent.futures import ProcessPoolExecutor
from . import paths
from . import commands

# 全局进程池执行器
executor = ProcessPoolExecutor(max_workers=2)

# 存储活跃的ROS进程
active_ros_processes = {}

def init_ros_environment():
    """初始化ROS环境"""
    def run_setup():
        process = subprocess.Popen(
            commands.SETUP_ROS_ENVS, 
            shell=True, 
            executable="/bin/bash", 
            stdout=subprocess.PIPE, 
            stderr=subprocess.PIPE
        )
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

def run_ros_command(command, process_id):
    """在后台运行ROS命令并管理进程"""
    try:
        print(command)
        process = subprocess.Popen(
            command,
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        active_ros_processes[process_id] = process
        
        stdout, stderr = process.communicate()
        
        # 记录输出
        print(f"Process {process_id} completed")
        print("STDOUT:", stdout.decode())
        print("STDERR:", stderr.decode())
        
        return process.returncode, stdout.decode(), stderr.decode()
    finally:
        active_ros_processes.pop(process_id, None)

@csrf_exempt
@require_http_methods(["POST"])
def start_basic_mapping(request):
    """启动基本地图构建的ROS launch文件"""
    if not init_ros_environment():
        return JsonResponse({'status': 500, 'error': 'Failed to initialize ROS environment'})
    
    try:
        # 解析请求数据
        if request.content_type == 'application/json':
            try:
                data = json.loads(request.body)
            except json.JSONDecodeError:
                return JsonResponse({'status': 400, 'message': 'Invalid JSON data'})
        else:
            data = request.POST

        if data.get('start'):
            import time
            process_id = str(int(time.time()))  # 使用时间戳作为进程ID
            
            # 使用线程池异步执行ROS命令
            future = executor.submit(
                run_ros_command,
                commands.START_BASIC_MAPPING,
                process_id
            )
            
            # 立即返回响应，不等待进程完成
            return JsonResponse({
                'status': 200,
                'message': 'ROS launch file started successfully',
                'process_id': process_id
            })
        else:
            return JsonResponse({
                'status': 410,
                'message': 'No start signal received'
            })
    except Exception as e:
        return JsonResponse({
            'status': 411,
            'message': str(e)
        })

@csrf_exempt
@require_http_methods(["POST"])
def stop_basic_mapping(request):
    """停止mapping节点并保存地图，然后关闭Rviz和Gazebo"""
    if not init_ros_environment():
        return JsonResponse({'status': 500, 'error': 'Failed to initialize ROS environment'})

    try:
        # 解析请求数据
        if request.content_type == 'application/json':
            try:
                data = json.loads(request.body)
            except json.JSONDecodeError:
                return JsonResponse({'status': 400, 'message': 'Invalid JSON data'})
        else:
            data = request.POST

        if data.get('stop'):
            process_id = data.get('process_id')
            
            # 如果有process_id，尝试终止对应进程
            if process_id and process_id in active_ros_processes:
                process = active_ros_processes[process_id]
                process.terminate()
                active_ros_processes.pop(process_id)
            
            # Step 1: 执行map_saver保存地图
            save_process = subprocess.Popen(
                commands.SAVE_MAP,
                shell=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            save_stdout, save_stderr = save_process.communicate()
            print("地图保存结果:")
            print(save_stdout.decode())
            
            if save_process.returncode != 0:
                return JsonResponse({
                    'status': 402, 
                    'message': 'Failed to save map: ' + save_stderr.decode()
                })

            # Step 2: 关闭Rviz和Gazebo
            print("正在关闭Rviz和Gazebo...")
            kill_rviz = subprocess.Popen(
                commands.KILL_RVIZ,
                shell=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            kill_gazebo = subprocess.Popen(
                commands.KILL_GAZEBO,
                shell=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            
            # 等待命令执行完成
            rviz_stdout, rviz_stderr = kill_rviz.communicate()
            gazebo_stdout, gazebo_stderr = kill_gazebo.communicate()
            
            print("Rviz关闭结果:", rviz_stdout.decode(), rviz_stderr.decode())
            print("Gazebo关闭结果:", gazebo_stdout.decode(), gazebo_stderr.decode())

            return JsonResponse({
                'status': 200, 
                'message': 'Map saved and Rviz/Gazebo closed successfully.',
                'details': {
                    'map_save': save_stdout.decode(),
                    'rviz_kill': rviz_stdout.decode() + rviz_stderr.decode(),
                    'gazebo_kill': gazebo_stdout.decode() + gazebo_stderr.decode()
                }
            })
        else:
            return JsonResponse({
                'status': 410, 
                'message': 'No stop signal received.'
            })
    except Exception as e:
        return JsonResponse({
            'status': 411, 
            'message': str(e)
        })