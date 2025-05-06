# 📘 SE 项目 API 文档（完整）

> **项目目录结构**
>
> - Django 项目名：`SE`
> - 子应用：
>   - `mapping`：负责仿真与建图控制
>   - `grapping`：负责抓取控制
> - 接口前缀：
>   - Mapping：`/api/mapping/`
>   - Grapping：`/api/grapping/`

------

## 📂 一、Simulation & Mapping 控制接口

所有 Mapping 接口均 **POST**，请求与返回均使用 JSON，且要求：

```json
Content-Type: application/json
```

### 1. 启动仿真 (start_simulation)

- **URL**：`/api/mapping/start_simulation`

- **请求体**：

  ```json
  { "start": true }
  ```
  
- **说明**：依次执行 `prereq.launch` → 等待 1s → `run.launch`。

- **成功响应**：

  ```json
  HTTP/1.1 200 OK
  {
    "status": 200,
    "message": "仿真启动成功"
  }
  ```

------

### 2. 停止仿真 (stop_simulation)

- **URL**：`/api/mapping/stop_simulation`

- **请求体**：

  ```json
  { "quit": true }
  ```
  
- **说明**：发布 ROS 指令 `data:'quit'`，让所有节点退出。

- **成功响应**：

  ```json
  HTTP/1.1 200 OK
  {
    "status": 200,
    "message": "已成功发送 quit 指令，仿真终止中"
  }
  ```

------

## 🗺️ 建图控制接口

### 3. 开始建图 (start_mapping)

- **URL**：`/api/mapping/start_mapping`

- **请求体**：

  ```json
  { "run": true }
  ```
  
- **说明**：发布 `/sm/mapping/cmd {data:'run'}`。

- **成功响应**：

  ```json
  HTTP/1.1 200 OK
  {
    "status": 200,
    "message": "建图命令发送成功"
  }
  ```

------

### 4. 保存地图 (save_mapping)

- **URL**：`/api/mapping/save_mapping`

- **请求体**：

  ```json
  { "save": true }
  ```
  
- **说明**：触发 ROS map_saver 保存当前地图。

- **成功响应**：

  ```json
  HTTP/1.1 200 OK
  {
    "status": 200,
    "message": "地图保存命令发送成功"
  }
  ```

------

### 5. 加载地图 (load_mapping)

- **URL**：`/api/mapping/load_mapping`

- **请求体**：

  ```json
  { "load": true }
  ```
  
- **说明**：发布 `/sm/mapping/cmd {data:'load'}`。

- **成功响应**：

  ```json
  HTTP/1.1 200 OK
  {
    "status": 200,
    "message": "地图加载命令发送成功"
  }
  ```

------

### 6. 卸载地图 (unload_mapping)

- **URL**：`/api/mapping/unload_mapping`

- **请求体**：

  ```json
  { "unload": true }
  ```
  
- **说明**：发布 `/sm/mapping/cmd {data:'unload'}`。

- **成功响应**：

  ```json
  HTTP/1.1 200 OK
  {
    "status": 200,
    "message": "地图卸载命令发送成功"
  }
  ```

------

## 🔚 组合操作接口

### 7. 停止并保存建图 (stop_and_save_mapping)

- **URL**：`/api/mapping/stop_and_save_mapping`

- **请求体**：

  ```json
  {
    "stop": true,
    "process_id": 12345
  }
  ```

- **说明**：先关闭建图节点、保存地图，再退出 RViz。

- **成功响应**：

  ```json
  HTTP/1.1 200 OK
  {
    "status": 200,
    "message": "地图已保存，Rviz 成功关闭"
  }
  ```

------

## 📌 公共返回状态码

| 状态码 | 含义                         |
| ------ | ---------------------------- |
| 200    | 操作成功                     |
| 400    | 请求体格式错误（非 JSON）    |
| 404    | 无效的 action 类型           |
| 410    | 控制指令参数缺失             |
| 500    | ROS 初始化失败或命令执行失败 |
| 402    | 地图保存失败                 |
| 403    | 地图保存成功但关闭 RViz 失败 |



------

## 🚀 二、Grapping 控制接口

同样所有 Grapping 接口均 **POST**，并要求 `Content-Type: application/json`。

### 1. 初始化抓取 (init_grapping)

- **URL**：`/api/grapping/init_grapping`

- **请求体**：

  ```json
  { "init": true }
  ```

- **说明**：发布 `/sm/grapping/cmd {data:'run'}`，并加载相关资源。

- **成功响应**：

  ```json
  HTTP/1.1 200 OK
  {
    "status": 200,
    "message": "抓取初始化成功"
  }
  ```

------

### 2. 启动抓取 (start_grapping)

- **URL**：`/api/grapping/start_grapping`

- **请求体**：

  ```json
  { "run": true }
  ```
  
- **说明**：发布 `/sm/grapping/cmd {data:'run'}`，启动抓取任务。

- **成功响应**：

  ```json
  HTTP/1.1 200 OK
  {
    "status": 200,
    "message": "抓取命令发送成功"
  }
  ```

------

## 🔄 三、使用示例

### Mapping 示例

```bash
# 启动仿真
curl -X POST http://<host>/api/mapping/start_simulation \
     -H "Content-Type: application/json" \
     -d '{"start": true}'

# 开始建图
curl -X POST http://<host>/api/mapping/start_mapping \
     -H "Content-Type: application/json" \
     -d '{"run": true}'

# 保存地图
curl -X POST http://<host>/api/mapping/save_mapping \
     -H "Content-Type: application/json" \
     -d '{"save": true}'
```

### Grapping 示例

```bash
# 初始化抓取
curl -X POST http://<host>/api/grapping/init_grapping \
     -H "Content-Type: application/json" \
     -d '{"init": true}'

# 启动抓取
curl -X POST http://<host>/api/grapping/start_grapping \
     -H "Content-Type: application/json" \
     -d '{"run": true}'
```