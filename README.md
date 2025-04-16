# 接口文档

## 开始建图

- 请求方式：POST

- 请求URL：/api/start_basic_mapping

- 请求参数：

  | 参数名字 | 参数说明 | 是否必须 | 类型 | 例子 | 备注 |
  | -------- | -------- | -------- | ---- | ---- | ---- |
  | start    | 开始建图 | 是       | bool | true | 无   |

- 返回参数：

  | 状态码status | 信息            | 数据                                                         | 备注            |
  | ------------ | --------------- | ------------------------------------------------------------ | --------------- |
  | 200          | 建图成功        | {"status": 200, "message": "ROS launch file executed successfully."} |                 |
  | 401          | 建图请求失败    | {'status': 401, 'message': stderr.decode()}                  | 大概率未source  |
  | 402          | 未收到start信号 | {'status': 402, 'message': 'No start signal received.'}      | 未收到start信号 |
  | 403          | 捕捉到异常      | {'status': 403, 'message': str(e)}                           | 建图执行异常    |

