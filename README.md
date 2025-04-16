# 接口文档

## 开始建图

- 请求方式：POST

- 请求URL：/api/start_basic_mapping

- 请求参数：

  | 参数名字 | 参数说明 | 是否必须 | 类型 | 例子 | 备注 |
  | -------- | -------- | -------- | ---- | ---- | ---- |
  | start    | 开始建图 | 是       | bool | true | 无   |

- 返回参数：

  | 状态码status | 信息            | 数据                                                         | 备注             |
  | ------------ | --------------- | ------------------------------------------------------------ | ---------------- |
  | 200          | 建图成功        | {"status": 200, "message": "ROS launch file executed successfully."} |                  |
  | 500          | 环境初始化失败  | {'status': 500, 'error': 'Failed to initialize ROS environment'} | 可能source未找到 |
  | 401          | 建图请求失败    | {'status': 401, 'message': stderr.decode()}                  | 可能source无效   |
  | 410          | 未收到start信号 | {'status': 410, 'message': 'No start signal received.'}      | 未收到start信号  |
  | 411          | 捕捉到异常      | {'status': 411, 'message': str(e)}                           | 执行异常         |

## 结束并保存建图

- 请求方式：POST

- 请求URL：/api/stop_basic_mapping

- 请求参数：

  | 参数名字 | 参数说明 | 是否必须 | 类型 | 例子 | 备注 |
  | -------- | -------- | -------- | ---- | ---- | ---- |
  | stop     | 结束建图 | 是       | bool | true | 无   |

- 返回参数：

  | 状态码status | 信息           | 数据                                                         | 备注               |
  | ------------ | -------------- | ------------------------------------------------------------ | ------------------ |
  | 200          | 结束建图成功   | {'status': 200, 'message': 'Map saved successfully.'}        |                    |
  | 500          | 环境初始化失败 | {'status': 500, 'error': 'Failed to initialize ROS environment'} | 可能source未找到   |
  | 401          | 终止建图失败   | {'status': 401, 'message': 'Failed to kill /sm/mapping: ' + kill_stderr.decode()} | 建议检查节点、环境 |
  | 402          | 保存建图失败   | {'status': 402, 'message': 'Failed to save map: ' + save_stderr.decode()} | 建议检查路径       |
  | 410          | 未收到stop信号 | {'status': 410, 'message': 'No stop signal received.'}       | 未收到stop信号     |
  | 411          | 捕捉到异常     | {'status': 411, 'message': str(e)}                           | 执行异常           |

