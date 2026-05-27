from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import json
import os
import webbrowser
import threading
import sys

# 配置静态文件目录为frontend文件夹
app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)  # 启用CORS支持跨域请求

# 数据存储文件
DATA_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data.json')
SCANS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scans.json')

# 初始化数据文件
def init_data_file():
    if not os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump([], f, ensure_ascii=False, indent=2)

# 读取数据
def read_data():
    init_data_file()
    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

# 写入数据
def write_data(data):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

# 扫描记录操作
def init_scans_file():
    if not os.path.exists(SCANS_FILE):
        with open(SCANS_FILE, 'w', encoding='utf-8') as f:
            json.dump([], f, ensure_ascii=False, indent=2)

def read_scans():
    init_scans_file()
    with open(SCANS_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

def write_scans(data):
    with open(SCANS_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

# ========== API路由 ==========

# 健康检查
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'message': 'Backend is running'})

# 获取所有项目
@app.route('/api/items', methods=['GET'])
def get_items():
    data = read_data()
    return jsonify(data)

# 添加新项目
@app.route('/api/items', methods=['POST'])
def add_item():
    data = read_data()
    new_item = request.json
    new_item['id'] = len(data) + 1
    data.append(new_item)
    write_data(data)
    return jsonify(new_item), 201

# 更新项目
@app.route('/api/items/<int:item_id>', methods=['PUT'])
def update_item(item_id):
    data = read_data()
    update_data = request.json
    for item in data:
        if item['id'] == item_id:
            item.update(update_data)
            write_data(data)
            return jsonify(item)
    return jsonify({'error': 'Item not found'}), 404

# 删除项目
@app.route('/api/items/<int:item_id>', methods=['DELETE'])
def delete_item(item_id):
    data = read_data()
    new_data = [item for item in data if item['id'] != item_id]
    if len(new_data) < len(data):
        write_data(new_data)
        return jsonify({'message': 'Item deleted'}), 200
    return jsonify({'error': 'Item not found'}), 404

# ========== 扫描记录 API ==========

# 新增扫描记录
@app.route('/api/scans', methods=['POST'])
def add_scan():
    scans = read_scans()
    new_scan = request.json
    new_scan['id'] = len(scans) + 1
    scans.append(new_scan)
    write_scans(scans)
    return jsonify(new_scan), 201

# 根据项目ID查询扫描记录
@app.route('/api/scans', methods=['GET'])
def get_scans():
    project_id = request.args.get('project_id', type=int)
    scans = read_scans()
    if project_id:
        scans = [s for s in scans if s.get('project_id') == project_id]
    return jsonify(scans)

# ========== 前端静态文件路由（必须放在API路由之后） ==========

# 根路由 - 返回前端首页
@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

# 静态文件路由（排除api路径，避免与API冲突）
@app.route('/<path:filename>')
def static_files(filename):
    if filename.startswith('api/'):
        return jsonify({'error': 'Not found'}), 404
    file_path = os.path.join(app.static_folder, filename)
    if os.path.exists(file_path) and os.path.isfile(file_path):
        return send_from_directory(app.static_folder, filename)
    # 如果不是静态文件，返回index.html（SPA模式）
    return send_from_directory(app.static_folder, 'index.html')

# ========== 启动配置 ==========

def open_browser():
    """延迟打开浏览器，确保服务器已启动"""
    import time
    time.sleep(1.5)
    webbrowser.open('http://localhost:8080')

if __name__ == '__main__':
    init_data_file()
    
    # 只在reloader子进程中打开浏览器（debug模式会启动两个进程）
    if os.environ.get('WERKZEUG_RUN_MAIN'):
        threading.Thread(target=open_browser, daemon=True).start()
    
    print("=" * 50)
    print("  Backend starting...")
    print("  Address: http://localhost:8080")
    print("  Browser will open automatically...")
    print("=" * 50)
    
    app.run(host='0.0.0.0', port=8080, debug=True)
