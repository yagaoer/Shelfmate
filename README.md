# 📡 ROS Simulation Control API 文档

> 本接口文档用于描述通过 Django 后端控制 ROS 仿真、建图、保存、终止等操作的接口定义与行为说明。

- 数据格式：`application/json`
- 请求方法：全部使用 `POST`
- 接口前缀：`/api/`
- 编码格式：`UTF-8`

------

## 🧭 通用返回字段



| 字段名    | 类型   | 描述                     |
| --------- | ------ | ------------------------ |
| `status`  | int    | 接口响应状态码（非HTTP） |
| `message` | string | 中文提示或错误信息       |
| `extra`   | dict   | （可选）附加调试信息     |

------

## 🔌 接口总览



| 接口路径                      | 描述                       |
| ----------------------------- | -------------------------- |
| `/api/start_simulation/`      | 启动Gazebo仿真环境         |
| `/api/start_mapping/`         | 启动建图进程               |
| `/api/save_mapping/`          | 发送保存地图命令           |
| `/api/stop_simulation/`       | 停止仿真进程               |
| `/api/stop_and_save_mapping/` | 停止建图+保存地图+关闭Rviz |

------

## 📥 请求参数说明（通用）

每个接口都根据其操作需要发送一个标志参数，例如：



| 参数名       | 类型    | 接口                    | 说明                             |
| ------------ | ------- | ----------------------- | -------------------------------- |
| `start`      | boolean | 启动类接口              | 表示发起启动动作                 |
| `stop`       | boolean | 停止类接口              | 表示发起停止动作                 |
| `quit`       | boolean | 停止仿真                | 表示退出整个ROS仿真系统          |
| `process_id` | string  | `stop_and_save_mapping` | （可选）后台进程标识符，用于终止 |

------

## 🔧 接口详细定义

### 1️⃣ `/api/start_simulation/` 启动仿真

- **描述**：初始化 ROS 并启动仿真环境（Gazebo + RViz）。
- **请求参数**：

```jso
{
  "start": true
}
```

- **成功响应**：

```json
{
  "status": 200,
  "message": "仿真启动成功"
}
```

------

### 2️⃣ `/api/start_mapping/` 启动建图模块

- **描述**：启动 ROS 建图指令，发布 `/sm/mapping/cmd run`。
- **请求参数**：

```json
{
  "start": true
}
```

- **响应示例**：

```json
{
  "status": 200,
  "message": "建图命令发送成功"
}
```

------

### 3️⃣ `/api/save_mapping/` 保存地图

- **描述**：触发地图保存命令。
- **请求参数**：

```json
{
  "save": true
}
```

- **响应示例**：

```json
{
  "status": 200,
  "message": "地图保存命令发送成功"
}
```

------

### 4️⃣ `/api/stop_simulation/` 停止仿真系统

- **描述**：发送 quit 指令，终止 ROS 系统主节点。
- **请求参数**：

```json
{
  "quit": true
}
```

- **响应示例**：

```json
{
  "status": 200,
  "message": "已成功发送 quit 指令，仿真终止中"
}
```

------

### 5️⃣ `/api/stop_and_save_mapping/` 停止建图+保存地图+关闭Rviz

- **描述**：终止 mapping 节点，保存地图并关闭 Rviz。
- **请求参数**：

```json
{
  "stop": true,
  "process_id": "1713898798" // 可选
}
```

- **成功响应**：

```json
{
  "status": 200,
  "message": "地图已保存，Rviz 成功关闭"
}
```

- **失败响应示例**：

```json
{
  "status": 403,
  "message": "地图已保存，但关闭 Rviz 失败",
  "rviz": false
}
```

------

## 🚨 错误码说明



| 状态码  | 说明                                     |
| ------- | ---------------------------------------- |
| 200     | 成功处理请求                             |
| 400     | 请求数据格式非法                         |
| 404     | 未知 action，命令未在 command_map 注册   |
| 410     | 未提供控制标志参数（如 start/stop/quit） |
| 411     | 服务端异常                               |
| 500     | ROS 环境初始化或命令执行失败             |
| 402/403 | 特定阶段失败（如地图保存或关闭Rviz失败） |