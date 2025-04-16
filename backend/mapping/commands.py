from . import paths
import os

SETUP_ROS_ENVS = f"source {paths.setup_path} && echo 'ROS environment initialized'"
START_BASIC_MAPPING = ['roslaunch', 'shelfmate', 'run.launch']
SAVE_MAP = ['rosrun', 'map_server', 'map_saver', '-f', paths.maps_path]
KILL_BASIC_MAPPING_NODE = ['rosnode', 'kill', '/sm/mapping']