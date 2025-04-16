# API 接口文档

------

## 1. 启动基本地图构建

### 接口说明

启动一个ROS命令，开始进行基本地图构建。返回响应后，ROS进程会在后台运行。

### 请求方法

- **POST**

### 请求URL

- `/start_basic_mapping/`

### 请求参数

#### 请求体 (JSON)

- `start`: (必选) 布尔值，表示是否启动地图构建。如果为 `true`，启动地图构建过程。

#### 示例请求

```json
{
  "start": true
}
```

### 响应参数

- `status`: 返回状态码
  - `200`: 启动成功
  - `500`: 初始化ROS环境失败
  - `400`: 请求数据格式不正确
  - `411`: 其他异常错误
- `message`: 返回消息，描述请求的处理结果。
- `process_id`: 返回启动的进程ID，使用时间戳生成。

#### 示例响应

```json
{
  "status": 200,
  "message": "ROS launch file started successfully",
  "process_id": "1618701469"
}
```

------

## 2. 停止基本地图构建

### 接口说明

停止正在进行的地图构建进程，并保存当前的地图，关闭与地图构建相关的ROS节点（如Rviz和Gazebo）。

### 请求方法

- **POST**

### 请求URL

- `/stop_basic_mapping/`

### 请求参数

#### 请求体 (JSON)

- `stop`: (必选) 布尔值，表示是否停止地图构建。
- `process_id`: (必选) 当前正在运行的地图构建进程的ID，通常是一个时间戳。

#### 示例请求

```json
{
  "stop": true,
  "process_id": "1618701469"
}
```

### 响应参数

- `status`: 返回状态码
  - `200`: 停止成功，地图已保存，Rviz和Gazebo已关闭
  - `500`: 初始化ROS环境失败
  - `402`: 保存地图失败
  - `410`: 未收到停止信号
  - `411`: 其他异常错误
- `message`: 返回消息，描述请求的处理结果。
- `details`: 返回更详细的处理信息，包括地图保存、Rviz和Gazebo关闭的详细信息。

#### 示例响应

```json
{
  "status": 200,
  "message": "Map saved and Rviz/Gazebo closed successfully.",
  "details": {
    "map_save": "Map saved to file.",
    "rviz_kill": "Rviz closed successfully.",
    "gazebo_kill": "Gazebo closed successfully."
  }
}
```

------

## 错误处理

- **400 - Invalid JSON data**: 请求体中的JSON数据格式错误。
- **410 - No start/stop signal received**: 没有收到相应的启动或停止信号。
- **411 - Other exceptions**: 其他未知错误，返回详细的错误信息。