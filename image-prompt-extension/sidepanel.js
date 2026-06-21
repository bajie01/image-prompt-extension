// ==================== 模型配置 ====================
const MODEL_CONFIG = {
  midjourney: { label: 'Midjourney' },
  dalle3: { label: 'DALL·E 3' },
  stable_diffusion: { label: 'Stable Diffusion' },
  flux: { label: 'Flux' },
  tongyi_wanxiang: { label: '通义万相' }
};

const COMPOSITION_LABELS = {
  subject: '主体',
  subject_orientation: '朝向',
  framing: '景别',
  camera_angle: '拍摄角度',
  lighting: '光线',
  color: '色彩',
  composition_type: '构图',
  mood: '氛围'
};

let currentResult = null;
let currentModel = 'midjourney';

// ==================== DOM 引用 ====================
const $ = (sel) => document.querySelector(sel);
const states = {
  empty: $('#empty-state'),
  loading: $('#loading-state'),
  error: $('#error-state'),
  result: $('#result-state')
};

// ==================== 状态切换 ====================
function showState(name) {
  Object.keys(states).forEach(key => {
    states[key].classList.toggle('active', key === name);
  });
}

// ==================== 加载当前任务 ====================
async function loadCurrentTask() {
  try {
    const task = await chrome.runtime.sendMessage({ type: 'get-current-task' });
    if (task) {
      renderTask(task);
      return;
    }
  } catch (msgErr) {
    console.log('[侧边栏] 消息发送失败，尝试直读 storage:', msgErr.message);
  }

  try {
    const data = await chrome.storage.session.get('currentTask');
    if (data.currentTask) {
      renderTask(data.currentTask);
      return;
    }
  } catch (storageErr) {
    console.warn('[侧边栏] 读取 storage 失败:', storageErr.message);
  }

  showState('empty');
}

function renderTask(task) {
  switch (task.status) {
    case 'processing':
      showState('loading');
      break;
    case 'error':
      showError(task.error || '未知错误');
      break;
    case 'done':
      if (task.result) {
        displayResult(task.result);
      } else {
        showState('empty');
      }
      break;
    default:
      showState('empty');
  }
}

// ==================== 展示结果 ====================
function displayResult(result) {
  currentResult = result;
  showState('result');

  $('#analysis-text').textContent = result.analysis || '图片分析';

  // 展示构图细节
  displayComposition(result.composition);

  // 触发默认 tab
  switchTab(currentModel);

  // 加入历史
  addToHistory(result);
}

// ==================== 构图细节 ====================
function displayComposition(comp) {
  const section = $('#composition-section');
  const grid = $('#composition-grid');
  const keyEl = $('#key-elements');

  if (!comp) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');

  // 渲染属性网格
  const items = [];
  Object.keys(COMPOSITION_LABELS).forEach(key => {
    const val = comp[key];
    if (val) {
      items.push({ label: COMPOSITION_LABELS[key], value: val });
    }
  });

  grid.innerHTML = items.map(item => `
    <div class="comp-item">
      <span class="comp-label">${item.label}</span>
      <span class="comp-value">${escapeHtml(item.value)}</span>
    </div>
  `).join('');

  // 关键元素标签
  if (comp.key_elements && comp.key_elements.length > 0) {
    keyEl.classList.remove('hidden');
    keyEl.innerHTML = comp.key_elements.map(el =>
      `<span class="element-tag">${escapeHtml(el)}</span>`
    ).join('');
  } else {
    keyEl.classList.add('hidden');
  }
}

// ==================== Tab 切换 ====================
function switchTab(model) {
  currentModel = model;

  document.querySelectorAll('.tab').forEach(el => {
    el.classList.toggle('active', el.dataset.model === model);
  });

  const modelData = currentResult?.models?.[model];
  if (!modelData) {
    $('#prompt-text').textContent = '该模型暂未生成 prompt';
    $('#model-note').textContent = '';
    $('#negative-section').classList.add('hidden');
    return;
  }

  $('#model-label').textContent = MODEL_CONFIG[model]?.label || model;
  $('#model-note').textContent = modelData.note || '';
  $('#prompt-text').textContent = modelData.prompt || '';

  const negEl = $('#negative-section');
  if (modelData.negative_prompt) {
    $('#negative-text').textContent = modelData.negative_prompt;
    negEl.classList.remove('hidden');
  } else {
    negEl.classList.add('hidden');
  }
}

// ==================== 复制 ====================
async function copyPrompt() {
  const modelData = currentResult?.models?.[currentModel];
  if (!modelData?.prompt) return;

  let text = modelData.prompt;
  if (modelData.negative_prompt) {
    text += '\n\nNegative Prompt:\n' + modelData.negative_prompt;
  }

  try {
    await navigator.clipboard.writeText(text);
    const btn = $('#copy-btn');
    const origHTML = btn.innerHTML;
    btn.innerHTML = '✅ 已复制';
    setTimeout(() => { btn.innerHTML = origHTML; }, 2000);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

// ==================== 错误 ====================
function showError(msg) {
  $('#error-message').textContent = msg;
  showState('error');
}

// ==================== 历史记录 ====================
const HISTORY_KEY = 'promptHistory';
const MAX_HISTORY = 20;

function addToHistory(result) {
  chrome.storage.local.get(HISTORY_KEY).then((data) => {
    const history = data[HISTORY_KEY] || [];
    history.unshift({
      analysis: result.analysis,
      composition: result.composition,
      models: result.models,
      timestamp: Date.now()
    });
    if (history.length > MAX_HISTORY) history.pop();
    chrome.storage.local.set({ [HISTORY_KEY]: history });
    renderHistory(history);
  }).catch(() => {});
}

function renderHistory(history) {
  const list = $('#history-list');
  if (!history || history.length === 0) {
    list.innerHTML = '<p class="history-empty">暂无历史记录</p>';
    return;
  }

  list.innerHTML = history.map((item, idx) => `
    <div class="history-item" data-index="${idx}">
      <p class="history-analysis">${escapeHtml(item.analysis || '图片')}</p>
      <p class="history-time">${formatTime(item.timestamp)}</p>
    </div>
  `).join('');

  list.querySelectorAll('.history-item').forEach(el => {
    el.addEventListener('click', () => {
      const idx = parseInt(el.dataset.index);
      const item = history[idx];
      if (item) {
        displayResult(item);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}

function loadHistory() {
  chrome.storage.local.get(HISTORY_KEY).then((data) => {
    renderHistory(data[HISTORY_KEY] || []);
  }).catch(() => {});
}

// ==================== 工具函数 ====================
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (isNaN(d.getTime())) return '';
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) {
    return `今天 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function pad(n) { return n.toString().padStart(2, '0'); }

// ==================== 事件绑定 ====================
document.addEventListener('DOMContentLoaded', () => {
  loadCurrentTask();
  loadHistory();
});

document.querySelectorAll('.tab').forEach(el => {
  el.addEventListener('click', () => switchTab(el.dataset.model));
});

$('#copy-btn').addEventListener('click', copyPrompt);

$('#clear-history-btn').addEventListener('click', () => {
  chrome.storage.local.remove(HISTORY_KEY).catch(() => {});
  renderHistory([]);
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'task-updated') {
    loadCurrentTask();
  }
});
