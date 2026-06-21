const DEFAULTS = {
  apiKey: '',
  model: 'qwen-vl-plus',
  endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions'
};

// 加载配置
async function loadConfig() {
  const config = await chrome.storage.sync.get(DEFAULTS);
  document.getElementById('api-key').value = config.apiKey || '';
  document.getElementById('model').value = config.model || 'qwen-vl-plus';
  document.getElementById('endpoint').value = config.endpoint || DEFAULTS.endpoint;
}

// 保存配置
async function saveConfig() {
  const apiKey = document.getElementById('api-key').value.trim();
  const model = document.getElementById('model').value;
  const endpoint = document.getElementById('endpoint').value.trim() || DEFAULTS.endpoint;

  if (!apiKey) {
    showStatus('请输入 API Key', 'error');
    return;
  }

  await chrome.storage.sync.set({ apiKey, model, endpoint });
  showStatus('✅ 设置已保存', 'success');
}

function showStatus(msg, type) {
  const el = document.getElementById('save-status');
  el.textContent = msg;
  el.className = 'save-status ' + type;
  setTimeout(() => { el.textContent = ''; el.className = 'save-status'; }, 3000);
}

// 测试连接
async function testConnection() {
  const btn = document.getElementById('test-btn');
  const resultEl = document.getElementById('test-result');
  btn.disabled = true;
  btn.textContent = '测试中...';
  resultEl.className = 'test-result';

  const apiKey = document.getElementById('api-key').value.trim();
  const endpoint = document.getElementById('endpoint').value.trim() || DEFAULTS.endpoint;
  const model = document.getElementById('model').value;

  if (!apiKey) {
    resultEl.textContent = '❌ 请先输入 API Key';
    resultEl.className = 'test-result fail';
    btn.disabled = false;
    btn.textContent = '测试连接';
    return;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: '回复"连接成功"即可，不需要其他内容' }
            ]
          }
        ],
        max_tokens: 50
      })
    });

    if (response.ok) {
      resultEl.textContent = '✅ 连接成功！API Key 有效';
      resultEl.className = 'test-result ok';
    } else {
      const errText = await response.text().catch(() => '');
      resultEl.textContent = `❌ API 返回错误 (${response.status}): ${errText.slice(0, 100)}`;
      resultEl.className = 'test-result fail';
    }
  } catch (err) {
    resultEl.textContent = `❌ 连接失败: ${err.message}`;
    resultEl.className = 'test-result fail';
  }

  btn.disabled = false;
  btn.textContent = '测试连接';
}

// 事件绑定
document.addEventListener('DOMContentLoaded', loadConfig);
document.getElementById('save-btn').addEventListener('click', saveConfig);
document.getElementById('test-btn').addEventListener('click', testConnection);
