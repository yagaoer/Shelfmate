import os

workspace_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../catkin_ws"))

setup_path = os.path.join(workspace_path, "devel", "setup.bash")
maps_path = os.path.join(workspace_path, "maps")


# 全局变量控制
SIM_MODE = "false"  # 全局变量控制sim模式