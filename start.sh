#!/bin/bash
echo "================================================"
echo "  Python前后端分离项目 - 启动脚本"
echo "================================================"
echo

echo "[1/3] 检查Python环境..."
if ! command -v python3 &> /dev/null; then
    echo "❌ 未检测到Python，请先安装Python 3.x"
    exit 1
fi
echo "✅ Python环境检测通过"
echo

echo "[2/3] 安装后端依赖..."
cd backend
pip3 install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败"
    exit 1
fi
echo "✅ 依赖安装完成"
echo

echo "[3/3] 启动后端服务..."
echo
echo "🚀 后端服务启动中..."
echo "📍 服务地址: http://localhost:8080"
echo "📖 API文档: 查看 README.md"
echo
echo "⚠️  请勿关闭此窗口！"
echo "⚠️  前端页面: 用浏览器打开 frontend/index.html"
echo
python3 app.py
