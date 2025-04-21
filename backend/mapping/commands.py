from . import paths
import os

SETUP_ROS_ENVS = f"source {paths.setup_path} && echo 'ROS environment initialized'"
START_SIM = "roslaunch shelfmate run.launch sim:=true"
START_BASIC_MAPPING = "rostopic pub -1 /sm/mapping/cmd std_msgs/String \"{data: 'run'}\""
SAVE_MAP = "rostopic pub -1 /sm/mapping/cmd std_msgs/String \"{data: 'save'}\""
KILL_BASIC_MAPPING_NODE = f"rosnode kill /sm/mapping"
KILL_RVIZ = "rostopic pub -1 /sm/mapping/cmd std_msgs/String \"{data: 'end'}\""
KILL_GAZEBO = "rosnode kill /gazebo /gazebo_gui && pkill -f '[g]azebo'"

