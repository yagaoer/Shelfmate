# 📘 SE 项目 API 文档

> 当前项目结构：
>
> - Django 项目名：`SE`
> - 子应用：
>   - `mapping`：负责 ROS 建图指令
>   - `grapping`：负责抓取，已注册，但暂无接口说明（后续补充）

接口前缀：

> - `mapping`：`/api/mapping/`
> - `grapping`：`/api/grapping/`
>
> 

------

## 📂 基础接口：Simulation & Mapping 控制

### 🔧 1. 启动仿真

- **URL**：`/api/mapping/start_simulation`
- **Method**：`POST`
- **请求体 JSON**：

```json
{
  "start": true
}
```

- **说明**：启动 `prereq.launch` 和 `run.launch` 并行仿真环境。
- **响应**：

```json
{
  "status": 200,
  "message": "仿真启动成功"
}
```

------

### 🛑 2. 停止仿真（退出 RVIZ）

- **URL**：`/api/mapping/stop_simulation`
- **Method**：`POST`
- **请求体 JSON**：

```json
{
  "quit": true
}
```

- **说明**：向 ROS 发送退出指令 `data: 'quit'`。
- **响应**：

```json
{
  "status": 200,
  "message": "已成功发送 quit 指令，仿真终止中"
}
```

------

## 🗺️ 建图控制接口

### 🧭 3. 开始建图

- **URL**：`/api/mapping/start_mapping`
- **Method**：`POST`
- **请求体 JSON**：

```json
{
  "run": true
}
```

- **说明**：启动 `/sm/mapping/cmd {data: 'run'}`。
- **响应**：

```json
{
  "status": 200,
  "message": "建图命令发送成功"
}
```

------

### 💾 4. 保存地图

- **URL**：`/api/mapping/save_mapping`
- **Method**：`POST`
- **请求体 JSON**：

```json
{
  "save": true
}
```

- **说明**：触发 `rosrun map_server map_saver`。
- **响应**：

```json
{
  "status": 200,
  "message": "地图保存命令发送成功"
}
```

------

### 📥 5. 加载地图

- **URL**：`/api/mapping/load_mapping`
- **Method**：`POST`
- **请求体 JSON**：

```json
{
  "load": true
}
```

- **响应**：

```json
{
  "status": 200,
  "message": "地图加载命令发送成功"
}
```

------

### 🗑️ 6. 卸载地图

- **URL**：`/api/mapping/unload_mapping`
- **Method**：`POST`
- **请求体 JSON**：

```json
{
  "unload": true
}
```

- **响应**：

```json
{
  "status": 200,
  "message": "地图卸载命令发送成功"
}
```

------

## 🔚 组合操作

### 💾🛑 7. 停止并保存建图

- **URL**：`/api/mapping/stop_and_save_mapping`
- **Method**：`POST`
- **请求体 JSON**：

```json
{
  "stop": true,
  "process_id": 12345
}
```

- **说明**：会先关闭建图节点、保存地图、然后关闭 RViz。
- **响应示例**：

```json
{
  "status": 200,
  "message": "地图已保存，Rviz 成功关闭"
}
```

------

## 📌 附录：状态码说明

| 状态码 | 含义                         |
| ------ | ---------------------------- |
| 200    | 操作成功                     |
| 400    | 请求体格式错误（非 JSON）    |
| 404    | 无效的 action 类型           |
| 410    | 控制指令参数缺失             |
| 500    | ROS 初始化失败或执行失败     |
| 402    | 地图保存失败                 |
| 403    | 地图保存成功但关闭 RViz 失败 |