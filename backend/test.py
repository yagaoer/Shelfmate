import os, httpx, json
from openai import OpenAI, OpenAIError

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY", "sk-ad52d75a270c4fd3a3a2063fc0c4d54c"),
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
)

try:
    resp = client.chat.completions.create(
        model="qwen-plus",
        messages=[
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user",   "content": "你是谁？"},
        ],
        extra_body={"enable_thinking": False},
    )
    print(resp.choices[0].message.content)
except OpenAIError as e:
    print("API error:", e)
