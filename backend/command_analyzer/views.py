from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
import os
from openai import OpenAI, OpenAIError # 导入OpenAI库
from django.views.decorators.http import require_http_methods
from navigate.views_waypoint import _perform_goto_waypoint # 导入导航执行函数

# 配置OpenAI客户端
# 在生产环境中，请务必通过环境变量管理API Key
client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY", "sk-ad52d75a270c4fd3a3a2063fc0c4d54c"), # ⚠️ 请替换为您的实际API Key，并考虑使用环境变量
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
)

# Create your views here.

@csrf_exempt
@require_http_methods(["POST"])
def recognize_command(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user_command = data.get('command', '')

            if not user_command:
                return JsonResponse({'error': '命令字符串为空'}, status=400)

            recognized_action = "未知指令"

            # --- 新增的针对"前往航点"的预处理逻辑 ---
            # 检查用户命令是否明确是"前往航点"或类似表达
            lower_user_command = user_command.lower()
            if "前往航点" in lower_user_command or \
               "到航点" in lower_user_command or \
               "去航点" in lower_user_command or \
               "导航到航点" in lower_user_command or \
               "走去航点" in lower_user_command:
                # 直接执行导航操作并返回结果
                result = _perform_goto_waypoint('航点') # 如果是前往航点，则目的地就是'航点'
                return JsonResponse(result)
            # --- 预处理逻辑结束 ---

            try:
                # 定义预期的行为列表
                predefined_actions = ["开始建图", "导入地图", "抓取物品", "标注航点"]
                action_list_str = "、".join(predefined_actions)

                prompt_messages = [
                    {"role": "system", "content": """你是一个专业的命令识别助手。你的任务是根据用户输入的命令，准确识别其意图。意图分为两类：
                    1.  **固定动作**: 从预设行为列表（如：开始建图、导入地图、抓取物品、标注航点）中选择最匹配的动作。
                    2.  **导航意图**: 如果命令是关于前往某个地方的（例如包含"去"、"到"、"前往"、"导航到"等关键词），请识别为'前往[目的地]'的格式，并精确提取出用户想要前往的具体地点。**即使目的地是'航点'，只要意图是导航，也请务必返回'前往航点'。**例如，'前往客厅'，'前往厨房'。

                    请严格遵守以下规则：
                    -   如果用户命令明确指向一个固定动作，请直接返回该动作的名称。
                    -   如果用户命令明确指向导航意图，请返回'前往[目的地]'的格式。
                    -   如果用户命令与以上任何类型都不匹配，或者意图模糊不清，请返回'未知指令'。
                    -   只返回最匹配的意图字符串，不要包含任何额外信息或解释。
                    """},
                                        {"role": "user", "content": f"""用户命令是："''{user_command}''".

                    请识别用户意图。例如：
                    - '帮我开始建图' -> '开始建图'
                    - '导入一下地图' -> '导入地图'
                    - '把那个盒子抓过来' -> '抓取物品'
                    - '给我标注一个航点' -> '标注航点'
                    - '我想在当前位置创建一个航点' -> '标注航点'
                    - '去客厅' -> '前往客厅'
                    - '到厨房去' -> '前往厨房'
                    - '我要去充电桩' -> '前往充电桩'
                    - '前往航点' -> '前往航点'
                    - '导航到航点' -> '前往航点'
                    - '走到航点' -> '前往航点'
                    - '你好' -> '未知指令'
                    - '今天天气真好' -> '未知指令'

                    你的识别结果是："""}
                                    ]

                resp = client.chat.completions.create(
                    model="qwen-plus", # 使用您在test.py中指定的模型
                    messages=prompt_messages,
                    temperature=0.0, # 将温度设为0，以获得确定性结果
                    max_tokens=50, # 限制响应长度
                    extra_body={"enable_thinking": False}, # 根据您的API服务可能需要此参数
                )

                llm_response_content = resp.choices[0].message.content.strip()

                # 后处理逻辑：首先检查是否是"前往"指令，然后检查是否在预设列表中
                if llm_response_content.startswith("前往") and len(llm_response_content) > 2: # 确保"前往"后面有内容
                    destination = llm_response_content[2:] # 提取目的地
                    result = _perform_goto_waypoint(destination)
                    return JsonResponse(result)
                elif llm_response_content in predefined_actions:
                    recognized_action = llm_response_content
                else:
                    recognized_action = "未知指令" # 如果LLM返回了不在列表中的内容，也视为未知指令

            except OpenAIError as e:
                print(f"调用大语言模型API时发生错误: {e}")
                return JsonResponse({'error': f'API调用失败或错误: {e}'}, status=500)
            except Exception as e:
                print(f"处理LLM响应时发生错误: {e}")
                return JsonResponse({'error': f'处理LLM响应时发生错误: {e}'}, status=500)

            return JsonResponse({'recognized_action': recognized_action})
        except json.JSONDecodeError:
            return JsonResponse({'error': '无效的JSON格式'}, status=400)
    return JsonResponse({'error': '只允许POST请求'}, status=405)
