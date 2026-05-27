// API基础URL（使用相对路径，因为前端由后端提供服务）
const API_BASE_URL = '/api';

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    checkBackendStatus();
    loadItems();
    
    // 添加回车键支持
    document.getElementById('item-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addItem();
        }
    });
});

// 检查后端状态
async function checkBackendStatus() {
    const statusIndicator = document.getElementById('status-indicator');
    const statusText = document.getElementById('status-text');
    
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (response.ok) {
            statusIndicator.className = 'status-dot connected';
            statusText.textContent = '后端连接正常';
        } else {
            throw new Error('Backend not responding');
        }
    } catch (error) {
        statusIndicator.className = 'status-dot disconnected';
        statusText.textContent = '后端未连接 - 请启动后端服务';
        console.error('Backend connection error:', error);
    }
}

// 加载所有项目
async function loadItems() {
    try {
        const response = await fetch(`${API_BASE_URL}/items`);
        if (!response.ok) {
            throw new Error('Failed to load items');
        }
        
        const items = await response.json();
        displayItems(items);
    } catch (error) {
        console.error('Error loading items:', error);
        document.getElementById('items-container').innerHTML = 
            '<p class="empty-message">无法加载数据，请检查后端服务</p>';
    }
}

// 显示项目列表
function displayItems(items) {
    const container = document.getElementById('items-container');
    
    if (items.length === 0) {
        container.innerHTML = '<p class="empty-message">暂无项目，请添加...</p>';
        return;
    }
    
    container.innerHTML = items.map(item => `
        <div class="item-card" data-id="${item.id}">
            <div class="item-content">
                <h3 class="item-name-link" onclick="enterProject(${item.id}, '${escapeAttr(item.name || '未命名项目')}')" title="点击进入扫描器">
                    ${escapeHtml(item.name || '未命名项目')}
                </h3>
                <p>ID: ${item.id} | 描述: ${escapeHtml(item.description || '无')}</p>
            </div>
            <div class="item-actions">
                <button class="scan-nav-btn" onclick="enterProject(${item.id}, '${escapeAttr(item.name || '未命名项目')}')">进入</button>
                <button class="edit-btn" onclick="editItem(${item.id})">编辑</button>
                <button class="delete-btn" onclick="deleteItem(${item.id})">删除</button>
            </div>
        </div>
    `).join('');
}

// 进入项目扫描器页面
function enterProject(id, name) {
    window.location.href = '/scanner.html?id=' + id + '&name=' + encodeURIComponent(name);
}

// 添加新项目
async function addItem() {
    const input = document.getElementById('item-input');
    const itemName = input.value.trim();
    
    if (!itemName) {
        alert('请输入项目名称');
        return;
    }
    
    const newItem = {
        name: itemName,
        description: `添加于 ${new Date().toLocaleString('zh-CN')}`
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newItem)
        });
        
        if (!response.ok) {
            throw new Error('Failed to add item');
        }
        
        input.value = '';
        await loadItems();
    } catch (error) {
        console.error('Error adding item:', error);
        alert('添加失败，请检查后端服务');
    }
}

// 编辑项目
async function editItem(itemId) {
    const newName = prompt('请输入新的项目名称:');
    if (!newName || !newName.trim()) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/items/${itemId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: newName.trim(),
                description: `更新于 ${new Date().toLocaleString('zh-CN')}`
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to update item');
        }
        
        await loadItems();
    } catch (error) {
        console.error('Error updating item:', error);
        alert('更新失败，请检查后端服务');
    }
}

// 删除项目
async function deleteItem(itemId) {
    if (!confirm('确定要删除这个项目吗？')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/items/${itemId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete item');
        }
        
        await loadItems();
    } catch (error) {
        console.error('Error deleting item:', error);
        alert('删除失败，请检查后端服务');
    }
}

// HTML转义函数（防止XSS）
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 属性转义（用于onclick等HTML属性中）
function escapeAttr(text) {
    return text.replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

// 定时检查后端状态
setInterval(checkBackendStatus, 5000);
