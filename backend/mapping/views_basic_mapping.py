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

    def start_mapping(self, start_command):
        """启动仿真"""
        start_process = subprocess.Popen(start_command, shell=True)
        start_process.wait()  # 等待命令完成
        
        if start_process.returncode == 0:
            print("Rviz 和 Gazebo 启动成功")
            return True
        else:
            print("启动 Rviz 和 Gazebo 失败")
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
def start_basic_mapping(request):
    """启动基本地图构建的ROS launch文件"""
    try:
        # 初始化ROS环境
        if not ros_client.init_ros_environment():
            return JsonResponse({'status': 500, 'error': 'Failed to initialize ROS environment'})

        ros_client.init_executor()

        # 解析请求数据
        if request.content_type == 'application/json':
            try:
                data = json.loads(request.body)
            except json.JSONDecodeError:
                return JsonResponse({'status': 400, 'message': 'Invalid JSON data'})
        else:
            data = request.POST

        if data.get('start'):
            process_id = str(int(time.time()))  # 使用时间戳作为进程ID
            
            # 使用线程池异步执行ROS命令
            try:
                future = executor.submit(
                    ros_client.run_ros_command,
                    commands.START_BASIC_MAPPING,
                    process_id
                )
            except RuntimeError as e:
                # 如果执行器已经关闭，重新初始化一个新的执行器
                print("Executor has been shutdown, reinitializing executor.")
                ros_client.init_executor()
                future = executor.submit(
                    ros_client.run_ros_command,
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
    try:
        # 初始化ROS环境
        if not ros_client.init_ros_environment():
            return JsonResponse({'status': 500, 'error': 'Failed to initialize ROS environment'})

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
            ros_client.stop_ros_process(process_id)
            
            # Step 1: 执行map_saver保存地图
            # save_process = subprocess.Popen(
            #     commands.SAVE_MAP,
            #     shell=True,
            #     stdout=subprocess.PIPE,
            #     stderr=subprocess.PIPE
            # )
            # save_stdout, save_stderr = save_process.communicate()
            # print("地图保存结果:")
            # print(save_stdout.decode())
            
            # if save_process.returncode != 0:
            #     return JsonResponse({
            #         'status': 402, 
            #         'message': 'Failed to save map: ' + save_stderr.decode()
            #     })

            # Step 2: 关闭Rviz和Gazebo
            print("正在关闭Rviz和Gazebo...")
            rviz_closed = ros_client.stop_mapping(commands.KILL_RVIZ)
            gazebo_closed = ros_client.stop_mapping(commands.KILL_GAZEBO)

            if rviz_closed and gazebo_closed:
                return JsonResponse({
                    'status': 200, 
                    'message': 'Map saved and Rviz/Gazebo closed successfully.'
                })
            else:
                return JsonResponse({
                    'status': 402, 
                    'message': 'Failed to close Rviz or Gazebo.',
                    'rviz': rviz_closed,
                    'gazebo': gazebo_closed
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
