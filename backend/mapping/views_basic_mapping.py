import json
import subprocess
import time
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from concurrent.futures import ProcessPoolExecutor
from . import paths
from . import commands
import os

# 全局进程池执行器
executor = None

# 存储活跃的ROS进程
active_ros_processes = {}

class ROSClient:
    def __init__(self):
        self.executor = None
        self.active_processes = {}

    def init_executor(self):
        """初始化执行器，确保执行器只初始化一次"""
        global executor
        if executor is None:
            executor = ProcessPoolExecutor(max_workers=2)
        try:
            # 尝试执行一个任务，看看executor是否还活跃
            executor.submit(lambda: None)
        except RuntimeError:
            # 如果执行器已经关闭，重新初始化一个新的执行器
            print("Executor has been shut down, reinitializing executor.")
            executor = ProcessPoolExecutor(max_workers=2)

    def run_ros_command(self, command, process_id):
        """在后台运行ROS命令并管理进程"""
        try:
            print(f"Running command: {command}")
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

    def stop_ros_process(self, process_id):
        """停止某个ROS进程"""
        if process_id and process_id in active_ros_processes:
            process = active_ros_processes[process_id]
            process.terminate()
            active_ros_processes.pop(process_id)

    def init_ros_environment(self):
        """初始化ROS环境"""
        def run_setup():
            env = os.environ.copy()
            env['DISPLAY'] = ':0'  # 强制设置显示环境变量
            process = subprocess.Popen(
                commands.SETUP_ROS_ENVS, 
                shell=True, 
                executable="/bin/bash", 
                stdout=subprocess.PIPE, 
                stderr=subprocess.PIPE,
                env=env  # 使用自定义环境
            )
            stdout, stderr = process.communicate()
            if process.returncode == 0:
                print("ROS environment initialized successfully.")
                print(stdout.decode())  # 打印标准输出
                return True
            else:
                print(f"Error initializing ROS environment: {stderr.decode()}")
                return False
        fail_time = 0
        while not run_setup():
            fail_time += 1
            print(f"Time {fail_time}: Failed to run setup, retrying...")
            if fail_time >= 5:
                return False
        return True

    def start_command(self, command):
        start_process = subprocess.Popen(command, shell=True)
        start_process.wait()  # 等待命令完成
        
        if start_process.returncode == 0:
            print(f"{command}: Started successfully.")
            return True
        else:
            print(f"{command}: Failed to start simulation.")
            return False

    def stop_mapping(self, stop_command):
        """停止仿真并打印失败时的输出信息"""
        # 启动子进程，捕获 stdout 和 stderr
        stop_process = subprocess.Popen(
            stop_command,
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        stdout, stderr = stop_process.communicate()  # 等待命令完成，获取输出

        if stop_process.returncode == 0 or stop_process.returncode == -15:
            print("Rviz 和 Gazebo 关闭成功")
            return True
        else:
            print("关闭 Rviz 和 Gazebo 失败")
            # 打印返回码
            print(f"Return code: {stop_process.returncode}")
            # 打印标准输出
            print("STDOUT:")
            print(stdout.decode().strip() or "(no stdout)")
            # 打印错误输出
            print("STDERR:")
            print(stderr.decode().strip() or "(no stderr)")
            return False


ros_client = ROSClient()


@csrf_exempt
@require_http_methods(["POST"])
def start_simulation(request):
    """启动仿真（Gazebo"""
    try:
        if not ros_client.init_ros_environment():
            return JsonResponse({'status': 500, 'error': 'Failed to initialize ROS environment'})

        if request.content_type == 'application/json':
            try:
                data = json.loads(request.body)
            except json.JSONDecodeError:
                return JsonResponse({'status': 400, 'message': 'Invalid JSON data'})
        else:
            data = request.POST

        if data.get('start'):
            success = ros_client.start_command(commands.START_SIM)
            if success:
                return JsonResponse({
                    'status': 200,
                    'message': 'Simulation started successfully'
                })
            else:
                return JsonResponse({
                    'status': 500,
                    'message': 'Failed to start simulation'
                })
        else:
            return JsonResponse({'status': 410, 'message': 'No start signal received'})
    except Exception as e:
        return JsonResponse({'status': 411, 'message': str(e)})
    finally:
        print("#################### Simulation Command #######################")


@csrf_exempt
@require_http_methods(["POST"])
def start_basic_mapping(request):
    """发送地图建图命令（run）"""
    try:
        if not ros_client.init_ros_environment():
            return JsonResponse({'status': 500, 'error': 'Failed to initialize ROS environment'})

        if request.content_type == 'application/json':
            try:
                data = json.loads(request.body)
            except json.JSONDecodeError:
                return JsonResponse({'status': 400, 'message': 'Invalid JSON data'})
        else:
            data = request.POST

        if data.get('start'):
            success = ros_client.start_command(commands.START_BASIC_MAPPING)
            if success:
                return JsonResponse({
                    'status': 200,
                    'message': 'Mapping command sent successfully'
                })
            else:
                return JsonResponse({
                    'status': 500,
                    'message': 'Failed to send mapping command'
                })
        else:
            return JsonResponse({'status': 410, 'message': 'No start signal received'})
    except Exception as e:
        return JsonResponse({'status': 411, 'message': str(e)})
    finally:
        print("#################### Mapping Command #######################")



@csrf_exempt
@require_http_methods(["POST"])
def stop_basic_mapping(request):
    """停止mapping节点并保存地图，然后关闭Rviz和Gazebo"""
    try:
        if not ros_client.init_ros_environment():
            return JsonResponse({'status': 500, 'error': 'Failed to initialize ROS environment'})

        if request.content_type == 'application/json':
            try:
                data = json.loads(request.body)
            except json.JSONDecodeError:
                return JsonResponse({'status': 400, 'message': 'Invalid JSON data'})
        else:
            data = request.POST

        if data.get('stop'):
            process_id = data.get('process_id')
            ros_client.stop_ros_process(process_id)

            # Step 1: 保存地图
            print("正在保存地图...")
            map_saved = ros_client.start_command(commands.SAVE_MAP)

            if not map_saved:
                return JsonResponse({
                    'status': 402, 
                    'message': 'Failed to save map.'
                })

            # Step 2: 关闭 Rviz
            print("正在关闭 Rviz...")
            rviz_closed = ros_client.stop_mapping(commands.KILL_RVIZ)
            # 如果需要的话也可以恢复 gazebo_closed
            # gazebo_closed = ros_client.stop_mapping(commands.KILL_GAZEBO)

            if rviz_closed:
                return JsonResponse({
                    'status': 200, 
                    'message': 'Map saved and Rviz closed successfully.'
                })
            else:
                return JsonResponse({
                    'status': 403, 
                    'message': 'Map saved but failed to close Rviz.',
                    'rviz': rviz_closed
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
    finally:
        print("#################### Ending Command #######################")

