// ========== 标签扫描匹配系统 - 前端逻辑 ==========
const API_BASE_URL = '/api';

let currentProjectId = null;
let currentProjectName = '';
let currentBuyer = '';
let supplierLabel = null;
let buyerLabel = null;
let cameraStream = null;

// ========== 模拟条码数据 ==========
const MOCK_BARCODES = {
    'SUPPLIER-001': { item_no: 'ITEM-2024-A001', supplier_code: 'SUP-CHN-8842', lot_number: 'LTN-2024-06-15A', gtin: '6941234567890', epc: 'EPC-30344C2B8000000000000001', rfid: 'ISO-18000-6C' },
    'SUPPLIER-002': { item_no: 'ITEM-2024-A002', supplier_code: 'SUP-CHN-8843', lot_number: 'LTN-2024-07-22B', gtin: '6941234567891', epc: 'EPC-30344C2B8000000000000002', rfid: 'ISO-18000-6C' },
    'SUPPLIER-003': { item_no: 'ITEM-2024-B101', supplier_code: 'SUP-KOR-9912', lot_number: 'LTN-2024-08-10C', gtin: '8801234567890', epc: 'EPC-30344C2B8000000000000003', rfid: 'ISO-18000-6C' },
    'SUPPLIER-004': { item_no: 'ITEM-2024-B102', supplier_code: 'SUP-JPN-7654', lot_number: 'LTN-2024-09-01D', gtin: '4901234567890', epc: 'EPC-30344C2B8000000000000004', rfid: 'ISO-18000-63' },
    'SUPPLIER-005': { item_no: 'ITEM-2024-C201', supplier_code: 'SUP-DEU-3321', lot_number: 'LTN-2024-05-18E', gtin: '4001234567890', epc: 'EPC-30344C2B8000000000000005', rfid: 'EPC-Gen2' },
};

const BUYER_TEMPLATES = {
    'buyer-a': { item_no: 'ITEM-2024-A001', supplier_code: 'SUP-CHN-8842', lot_number: 'LTN-2024-06-15A', gtin: '6941234567890', epc: 'EPC-30344C2B8000000000000001', rfid: 'ISO-18000-6C' },
    'buyer-b': { item_no: 'ITEM-2024-B101', supplier_code: 'SUP-KOR-9912', lot_number: 'LTN-2024-08-10C', gtin: '8801234567890', epc: 'EPC-30344C2B8000000000000003', rfid: 'ISO-18000-6C' },
    'buyer-c': { item_no: 'ITEM-2024-C201', supplier_code: 'SUP-DEU-3321', lot_number: 'LTN-2024-05-18E', gtin: '4001234567890', epc: 'EPC-30344C2B8000000000000005', rfid: 'EPC-Gen2' }
};

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', function () {
    const urlParams = new URLSearchParams(window.location.search);
    currentProjectId = urlParams.get('id');
    currentProjectName = urlParams.get('name') || '未命名';
    document.getElementById('project-name').textContent = currentProjectName;
    document.title = currentProjectName + ' - 标签匹配系统';
    if (!currentProjectId) { window.location.href = '/'; return; }
});

// ========== 买家选择 ==========
function onBuyerChange() {
    currentBuyer = document.getElementById('buyer-select').value;
    if (!currentBuyer) {
        document.getElementById('buyer-content').innerHTML =
            '<div class="label-placeholder"><div class="placeholder-icon">&#128203;</div><p>请先选择买家并扫描</p></div>';
        buyerLabel = null;
        updateVerifier(null, null);
        return;
    }
    buyerLabel = BUYER_TEMPLATES[currentBuyer];
    renderBuyerLabel(buyerLabel);
    if (supplierLabel) { doVerification(supplierLabel, buyerLabel); }
}

// ========== 模拟扫描 ==========
function simulateScan() {
    if (!currentBuyer) { alert('请先选择买家公司'); return; }
    const keys = Object.keys(MOCK_BARCODES);
    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    supplierLabel = MOCK_BARCODES[randomKey];
    supplierLabel._barcode = randomKey;
    renderSupplierLabel(supplierLabel);
    doVerification(supplierLabel, buyerLabel);
    saveScanRecord(randomKey, supplierLabel, buyerLabel);
}

// ========== 渲染标签 ==========
function renderSupplierLabel(data) {
    const content = document.getElementById('supplier-content');
    if (!data) {
        content.innerHTML = '<div class="label-placeholder"><div class="placeholder-icon">&#128203;</div><p>等待扫描供应商标签...</p></div>';
        return;
    }
    content.innerHTML = `
        <div class="label-data-row"><span class="label-data-label">Item No</span><span class="label-data-value">${escapeHtml(data.item_no)}</span></div>
        <div class="label-data-row"><span class="label-data-label">Supplier Code</span><span class="label-data-value">${escapeHtml(data.supplier_code)}</span></div>
        <div class="label-data-row"><span class="label-data-label">Lot Number</span><span class="label-data-value">${escapeHtml(data.lot_number)}</span></div>
        <div class="label-data-row"><span class="label-data-label">GTIN</span><span class="label-data-value">${escapeHtml(data.gtin)}</span></div>
        <div class="label-data-row"><span class="label-data-label">EPC-Code</span><span class="label-data-value">${escapeHtml(data.epc)}</span></div>
        <div class="label-data-row"><span class="label-data-label">RFID Spec</span><span class="label-data-value">${escapeHtml(data.rfid)}</span></div>
        <div style="text-align:center;margin-top:15px;"><div id="supplier-qrcode"></div></div>
    `;
    setTimeout(() => drawQRCode('supplier-qrcode', data.gtin + '|' + data.lot_number), 100);
}

function renderBuyerLabel(data) {
    const content = document.getElementById('buyer-content');
    if (!data) {
        content.innerHTML = '<div class="label-placeholder"><div class="placeholder-icon">&#128203;</div><p>请先选择买家并扫描</p></div>';
        return;
    }
    const buyerName = document.getElementById('buyer-select').selectedOptions[0]?.text || '';
    content.innerHTML = `
        <div class="label-data-row"><span class="label-data-label">Item No</span><span class="label-data-value" id="bv-item_no">${escapeHtml(data.item_no)}</span></div>
        <div class="label-data-row"><span class="label-data-label">Supplier Code</span><span class="label-data-value" id="bv-supplier_code">${escapeHtml(data.supplier_code)}</span></div>
        <div class="label-data-row"><span class="label-data-label">Lot Number</span><span class="label-data-value" id="bv-lot_number">${escapeHtml(data.lot_number)}</span></div>
        <div class="label-data-row"><span class="label-data-label">GTIN</span><span class="label-data-value" id="bv-gtin">${escapeHtml(data.gtin)}</span></div>
        <div class="label-data-row"><span class="label-data-label">EPC-Code</span><span class="label-data-value" id="bv-epc">${escapeHtml(data.epc)}</span></div>
        <div class="label-data-row"><span class="label-data-label">RFID Spec</span><span class="label-data-value" id="bv-rfid">${escapeHtml(data.rfid)}</span></div>
        <div style="padding:15px;margin-top:15px;background:#f8f9ff;border-radius:8px;">
            <div style="font-weight:bold;color:#667eea;margin-bottom:8px;">&#128230; Shipping Label</div>
            <div class="label-data-row"><span class="label-data-label">Company</span><span class="label-data-value">${escapeHtml(buyerName)}</span></div>
            <div class="label-data-row"><span class="label-data-label">Pallet/SCC</span><span class="label-data-value">SCC-${escapeHtml(data.lot_number)}</span></div>
        </div>
        <div style="text-align:center;margin-top:15px;"><div id="buyer-qrcode"></div></div>
    `;
    setTimeout(() => drawQRCode('buyer-qrcode', data.gtin + '|' + data.lot_number), 100);
}

// ========== 验证匹配 ==========
function doVerification(supplier, buyer) {
    const fields = ['item_no', 'supplier_code', 'lot_number', 'gtin', 'epc', 'rfid'];
    const results = fields.map(f => supplier[f] === buyer[f]);
    const allMatch = results.every(r => r);

    // 更新买家标签高亮
    fields.forEach(f => {
        const el = document.getElementById('bv-' + f);
        if (el) {
            el.className = 'label-data-value ' + (supplier[f] === buyer[f] ? 'match' : 'mismatch');
        }
    });

    // 更新验证器
    updateVerifier(allMatch, results);
    saveScanRecord(supplier._barcode || 'manual', supplier, buyer);
}

function updateVerifier(allMatch, results) {
    const circle = document.getElementById('verifier-circle');
    const text = document.getElementById('verifier-text');
    const icon = circle.querySelector('.verifier-icon');

    circle.className = 'verifier-circle';
    if (results === null) {
        icon.innerHTML = '&#9888;';
        text.textContent = '待验证';
        return;
    }

    if (allMatch) {
        circle.classList.add('matched');
        icon.innerHTML = '&#10004;';
        text.textContent = 'MATCH - Labels Verified';
    } else {
        circle.classList.add('mismatched');
        icon.innerHTML = '&#10008;';
        const mismatchCount = results.filter(r => !r).length;
        text.textContent = mismatchCount + ' field(s) Mismatch';
    }
}

// ========== 摄像头 ==========
async function openCamera() {
    if (!currentBuyer) { alert('请先选择买家公司'); return; }
    const zone = document.getElementById('camera-zone');
    zone.style.display = 'block';
    zone.scrollIntoView({ behavior: 'smooth' });
    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        document.getElementById('camera-preview').srcObject = cameraStream;
    } catch (err) {
        alert('无法访问摄像头: ' + err.message);
    }
}

function closeCamera() {
    if (cameraStream) { cameraStream.getTracks().forEach(t => t.stop()); cameraStream = null; }
    document.getElementById('camera-zone').style.display = 'none';
}

function captureScan() {
    const video = document.getElementById('camera-preview');
    const canvas = document.getElementById('capture-canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0);
    closeCamera();
    simulateScan();
}

// ========== 手动输入验证 ==========
function manualVerify() {
    const input = document.getElementById('barcode-input').value.trim();
    if (!input) { alert('请输入条码/GTIN/批次号'); return; }
    if (!currentBuyer) { alert('请先选择买家公司'); return; }

    // 查找匹配的供应商数据
    let found = null;
    Object.entries(MOCK_BARCODES).forEach(([key, val]) => {
        if (val.gtin === input || val.lot_number === input || val.item_no === input || key === input) {
            found = val;
            found._barcode = key;
        }
    });

    if (!found) { alert('未找到匹配的标签数据'); return; }
    supplierLabel = found;
    renderSupplierLabel(supplierLabel);
    doVerification(supplierLabel, buyerLabel);
    document.getElementById('barcode-input').value = '';
}

// ========== 打印 ==========
function printLabels() {
    if (!supplierLabel || !buyerLabel) { alert('请先完成扫描验证'); return; }
    const win = window.open('', '_blank', 'width=800,height=600');
    const allMatch = ['item_no','supplier_code','lot_number','gtin','epc','rfid'].every(f => supplierLabel[f] === buyerLabel[f]);
    win.document.write(`
        <html><head><title>Print Labels</title>
        <style>body{font-family:Arial;padding:20px;}.label{border:2px solid #000;padding:15px;margin-bottom:20px;page-break-inside:avoid;}
        .row{display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #eee;}
        .key{color:#666;}.val{font-weight:bold;}.status{color:${allMatch?'green':'red'};font-size:1.2em;text-align:center;}
        @media print{.label{border-width:1px;}}</style></head><body>
        <h2>${currentProjectName} - Label Print</h2>
        <div class="status">${allMatch ? 'MATCH Verified' : 'MISMATCH Detected'}</div>
        <div class="label"><h3>Supplier Label</h3>${labelToHTML(supplierLabel)}</div>
        <div class="label"><h3>Buyer Label</h3>${labelToHTML(buyerLabel)}</div>
        <button onclick="window.print()" style="padding:10px 30px;font-size:1em;margin:20px auto;display:block;">Print</button>
        </body></html>
    `);
}

function labelToHTML(label) {
    const fields = [['Item No', 'item_no'], ['Supplier Code', 'supplier_code'], ['Lot Number', 'lot_number'], ['GTIN', 'gtin'], ['EPC-Code', 'epc'], ['RFID', 'rfid']];
    return fields.map(([key, f]) => '<div class="row"><span class="key">' + key + ':</span><span class="val">' + escapeHtml(label[f]) + '</span></div>').join('');
}

// ========== 保存记录 ==========
async function saveScanRecord(barcode, supplier, buyer) {
    const allMatch = ['item_no','supplier_code','lot_number','gtin','epc','rfid'].every(f => supplier[f] === buyer[f]);
    const payload = {
        project_id: parseInt(currentProjectId),
        project_name: currentProjectName,
        barcode: barcode,
        supplier: supplier,
        buyer: buyer,
        buyer_name: document.getElementById('buyer-select').selectedOptions[0]?.text || '',
        matched: allMatch,
        time: new Date().toLocaleString('zh-CN')
    };
    try {
        await fetch(API_BASE_URL + '/scans', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (err) { console.error('Save error:', err); }
}

// ========== 重置 ==========
function resetScan() {
    supplierLabel = null;
    updateVerifier(null, null);
    renderSupplierLabel(null);
    if (currentBuyer) { renderBuyerLabel(buyerLabel); }
}

// ========== 二维码 ==========
function drawQRCode(elementId, text) {
    const el = document.getElementById(elementId);
    if (!el || !window.QRCode) return;
    el.innerHTML = '';
    new QRCode(el, { text: text, width: 80, height: 80, colorDark: '#333', colorLight: '#fff' });
}

// ========== 工具函数 ==========
function goBack() { window.location.href = '/'; }
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
}
