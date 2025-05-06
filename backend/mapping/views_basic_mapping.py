import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from . import commands
from .commands import command_map, START_PREREQ, START_RUN
from .rosclients import ROSClient
import subprocess

ros_client = ROSClient()

# ==== 通用辅助函数 ====

def get_json_data(request):
    try:
        if request.content_type == 'application/json':
            return json.loads(request.body)
        return request.POST
    except json.JSONDecodeError:
        return None

def safe_json_response(status, message, extra=None):
    res = {'status': status, 'message': message}
    if extra:
        res.update(extra)
    return JsonResponse(res)

def ensure_ros_ready():
    if not ros_client.init_ros_environment():
        return safe_json_response(500, 'ROS 环境初始化失败')
    return None

# ==== 统一接口 ====

@csrf_exempt
@require_http_methods(["POST"])
def start_simulation(request):
    return ros_command_handler(request, 'start_simulation')

@csrf_exempt
@require_http_methods(["POST"])
def start_mapping(request):
    return ros_command_handler(request, 'start_mapping')

@csrf_exempt
@require_http_methods(["POST"])
def stop_simulation(request):
    return ros_command_handler(request, 'stop_simulation')

@csrf_exempt
@require_http_methods(["POST"])
def save_mapping(request):
    return ros_command_handler(request, 'save_mapping')

@csrf_exempt
@require_http_methods(["POST"])
def load_mapping(request):
    return ros_command_handler(request, 'load_mapping')

@csrf_exempt
@require_http_methods(["POST"])
def unload_mapping(request):
    return ros_command_handler(request, 'unload_mapping')

# ==== 统一接口处理器 ====

def ros_command_handler(request, action):
    """统一的 ROS 控制命令处理接口"""
    ros_ready = ensure_ros_ready()
    if ros_ready:
        return ros_ready

    data = get_json_data(request)
    if data is None:
        return safe_json_response(400, '无效的 JSON 格式')

    conf = command_map.get(action)
    if not conf:
        return safe_json_response(404, f'未知操作类型：{action}')

    if not data.get(conf['flag']):
        return safe_json_response(410, f"未收到 {conf['flag']} 控制指令")

    print(f"➡ 正在执行 ROS 指令: {conf['cmd']}")
    success = ros_client.start_command(conf['cmd'])
    if success:
        return safe_json_response(200, conf['msg_success'])
    else:
        return safe_json_response(500, conf['msg_fail'])
    
# ==== 仅用于停止并保存建图 ====

@csrf_exempt
@require_http_methods(["POST"])
def stop_and_save_mapping(request):
    """停止建图节点，保存地图，关闭 Rviz"""
    ros_ready = ensure_ros_ready()
    if ros_ready:
        return ros_ready

    data = get_json_data(request)
    if data is None:
        return safe_json_response(400, '无效的 JSON 格式')

    if not data.get('stop'):
        return safe_json_response(410, '未收到 stop 控制指令')

    process_id = data.get('process_id')
    ros_client.stop_ros_process(process_id)

    print("正在保存地图...")
    map_saved = ros_client.start_command(commands.SAVE_MAP)
    if not map_saved:
        return safe_json_response(402, '地图保存失败')

    print("正在关闭 Rviz...")
    rviz_closed = ros_client.stop_mapping(commands.KILL_RVIZ)

    if rviz_closed:
        return safe_json_response(200, '地图已保存，Rviz 成功关闭')
    else:
        return safe_json_response(403, '地图已保存，但关闭 Rviz 失败', {'rviz': False})



