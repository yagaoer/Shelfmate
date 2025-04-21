## 🌐 ROS 仿真建图控制接口文档

### 基础信息

- 协议：`HTTP`
- 数据格式：`application/json`
- 返回格式：`application/json`
- 所有接口均为 `POST` 请求
- 通信基于 Django + ROS 子进程管理框架

------

## 1️⃣ 启动仿真接口

### `POST /start_simulation/`

#### 功能说明

启动 ROS 仿真环境，包括 Gazebo以及核心功能节点。

(必须先启动)

#### 请求参数



| 参数名 | 类型 | 是否必填 | 说明          |
| ------ | ---- | -------- | ------------- |
| start  | bool | 是       | 固定为 `true` |

#### 示例请求

```json
{
  "start": true
}
```

#### 成功响应

```json
{
  "status": 200,
  "message": "Simulation started successfully"
}
```

#### 失败响应示例

```json
{
  "status": 500,
  "message": "Failed to start simulation"
}
```

------

## 2️⃣ 启动建图接口

### `POST /start_basic_mapping/`

#### 功能说明

向 `/sm/mapping/cmd` 话题发布 `run` 命令，启动建图流程，要求 `/sm/mapping` 节点已经运行。

#### 请求参数



| 参数名 | 类型 | 是否必填 | 说明          |
| ------ | ---- | -------- | ------------- |
| start  | bool | 是       | 固定为 `true` |

#### 示例请求

```json
{
  "start": true
}
```

#### 成功响应

```json
{
  "status": 200,
  "message": "Mapping command sent successfully"
}
```

------

## 3️⃣ 停止建图并保存地图接口

### `POST /stop_basic_mapping/`

#### 功能说明

- 终止建图进程
- 保存当前地图
- 关闭 RViz（可扩展关闭 Gazebo）

#### 请求参数



| 参数名     | 类型   | 是否必填 | 说明                                 |
| ---------- | ------ | -------- | ------------------------------------ |
| stop       | bool   | 是       | 固定为 `true`                        |
| process_id | string | 否       | （可选）需终止的后台 mapping 进程 ID |

#### 示例请求

```json
{
  "stop": true,
  "process_id": "1713671003"
}
```

#### 成功响应

```json
{
  "status": 200,
  "message": "Map saved and Rviz closed successfully."
}
```

#### 保存失败或关闭失败示例

```json
{
  "status": 402,
  "message": "Failed to save map."
}
{
  "status": 403,
  "message": "Map saved but failed to close Rviz.",
  "rviz": false
}
```

------

## 📌 错误码说明



| 状态码 | 说明                                  |
| ------ | ------------------------------------- |
| 200    | 操作成功                              |
| 400    | 请求体格式错误                        |
| 410    | 缺失控制参数（如 `start` 或 `stop`）  |
| 411    | 后端程序异常（Python 抛出 Exception） |
| 500    | ROS 环境初始化失败或命令执行失败      |
| 402    | 地图保存失败                          |
| 403    | 地图保存成功但关闭 RViz 失败          |