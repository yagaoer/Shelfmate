import os

workspace_path = os.path.abspath(os.path.join(os.path.dirname(__file__), os.path.expanduser("../../shelfmate-ros")))

setup_path = os.path.join(workspace_path, "devel", "setup.bash")
maps_path = os.path.join(workspace_path, "maps")
waypoints_path = os.path.join(workspace_path, "src", "shelfmate", "maps", "waypoints.xml")
model_path = "/home/ubuntu/SE/backend/wp"
# 全局变量控制
SIM_MODE = "true"  # 全局变量控制sim模式


if __name__ == "__main__":
    print(workspace_path)
    print(maps_path)
    print(waypoints_path)