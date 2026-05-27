# Python前后端分离项目

这是一个基于Flask的简单前后端分离项目示例，端口为8080。

## ✨ 新特性

- 🚀 **一键启动** - 只需启动后端，浏览器自动打开
- 🎯 **无需额外服务器** - 前端由后端直接提供，不需要单独的HTTP服务器
- 🔄 **自动打开浏览器** - 后端启动后自动打开前端首页

## 项目结构

```
.
├── backend/           # 后端目录
│   ├── app.py        # Flask主应用（提供静态文件 + API）
│   ├── requirements.txt  # Python依赖
│   └── data.json      # 数据存储文件（自动生成）
└── frontend/         # 前端目录（由后端直接提供）
    ├── index.html     # 主页面
    ├── style.css      # 样式文件
    └── script.js      # JavaScript逻辑
```

## 功能特性

- ✅ RESTful API设计
- ✅ CORS跨域支持
- ✅ 健康状态检查
- ✅ 完整的CRUD操作
- ✅ 现代化UI设计
- ✅ 响应式布局
- ✅ 自动打开浏览器
- ✅ 前端由后端直接提供服务

## 快速开始

### 1. 安装后端依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 启动后端服务（自动打开浏览器）

```bash
cd backend
python app.py
```

后端将在 `http://localhost:8080` 启动，**浏览器会自动打开前端首页**。

无需额外步骤，直接开始使用！

## API接口文档

### 健康检查
- **GET** `/api/health`
- 响应: `{"status": "ok", "message": "Backend is running"}`

### 获取所有项目
- **GET** `/api/items`
- 响应: 项目数组

### 添加新项目
- **POST** `/api/items`
- 请求体: `{"name": "项目名", "description": "描述"}`
- 响应: 创建的项目对象

### 更新项目
- **PUT** `/api/items/<id>`
- 请求体: `{"name": "新名称", "description": "新描述"}`
- 响应: 更新后的项目对象

### 删除项目
- **DELETE** `/api/items/<id>`
- 响应: `{"message": "Item deleted"}`

## 技术栈

### 后端
- Python 3.x
- Flask 3.0.0
- Flask-CORS 4.0.0

### 前端
- HTML5
- CSS3
- 原生JavaScript (ES6+)

## 注意事项

1. 确保端口8080未被占用
2. 前端需要通过HTTP服务器访问（避免CORS问题）
3. 数据存储在 `backend/data.json` 文件中
4. 建议在生产环境使用更安全的数据存储方案（如数据库）

## 开发说明

- 后端启用了调试模式，代码修改会自动重载
- 前端修改需要手动刷新浏览器
- 可以在浏览器开发者工具中查看API请求和响应

## 故障排查

### 后端无法启动
- 检查端口8080是否被占用
- 确认已安装所有依赖包

### 前端无法连接后端
- 确认后端服务已启动
- 检查浏览器控制台是否有CORS错误
- 确认API地址配置正确

## 许可证

MIT License
