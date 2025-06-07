# 阶段 1：构建前端
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

# 复制 package.json 和 package-lock.json 以利用 Docker 缓存
COPY ./frontend/package*.json ./

# 安装前端依赖
RUN npm install

# 复制前端的其余源代码
COPY ./frontend/ .

# 构建 React 应用程序
RUN npm run build

# 阶段 2：构建后端
FROM python:3.9-slim-buster AS backend-builder

WORKDIR /app/backend

# 复制 requirements.txt 以安装 Python 依赖
COPY ./backend/requirements.txt ./

# 安装后端依赖
RUN pip install --no-cache-dir -r requirements.txt

# 复制后端其余源代码
COPY ./backend/ .

# 阶段 3：最终镜像
FROM python:3.9-slim-buster

WORKDIR /app

# 从 backend-builder 阶段复制后端代码
COPY --from=backend-builder /app/backend/ .

# 从 frontend-builder 阶段复制已构建的前端输出
# 前端构建输出在 frontend-builder 阶段的 /app/frontend/build 目录中
# 我们将其复制到最终镜像的 ./backend/frontend_static 目录中，假设您的 Django 应用
# 配置为从这个位置提供静态文件。
COPY --from=frontend-builder /app/frontend/build ./backend/frontend_static

# 暴露您的 Django 应用程序将运行的端口（Django 开发服务器的默认端口是 8000）
EXPOSE 8000

# 运行 Django 应用程序的命令。
# 对于生产环境，您应该使用 WSGI 服务器，如 Gunicorn 或 uWSGI，而不是 runserver。
# 例如使用 Gunicorn：CMD ["gunicorn", "--bind", "0.0.0.0:8000", "backend.wsgi:application"]
CMD ["python", "backend/manage.py", "runserver", "0.0.0.0:8000"]
