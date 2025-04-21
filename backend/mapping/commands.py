from . import paths
import os

SETUP_ROS_ENVS = f"source {paths.setup_path} && echo 'ROS environment initialized'"
START_BASIC_MAPPING = f"roslaunch shelfmate run.launch"
SAVE_MAP = f"rosrun map_server map_saver -f {paths.maps_path}"
KILL_BASIC_MAPPING_NODE = f"rosnode kill /sm/mapping"
KILL_RVIZ = f"rosnode kill /rviz"
KILL_GAZEBO = "rosnode kill /gazebo /gazebo_gui && pkill -f '[g]azebo'"