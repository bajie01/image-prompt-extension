// 默认配置
const DEFAULTS = {
  apiKey: '',
  model: 'qwen-vl-plus',
  endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
  targetModels: ['midjourney', 'dalle3', 'stable_diffusion', 'flux', 'tongyi_wanxiang']
};

// 安装时创建右键菜单
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'image-to-prompt',
    title: '获取 AI Prompt',
    contexts: ['image']
  });
  console.log('[图片转 Prompt] 已安装，右键菜单已创建');
});

// ==================== 核心：处理右键点击 ====================
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== 'image-to-prompt') return;
  console.log('[图片转 Prompt] 触发右键，srcUrl:', info.srcUrl?.slice(0, 60));

  const tabId = tab?.id;
  if (tabId) {
    chrome.sidePanel.open({ tabId }).catch(err => {
      console.warn('[图片转 Prompt] 侧边栏同步打开失败:', err.message);
    });
  }

  processImage(info.srcUrl, tabId);
});

async function processImage(srcUrl, tabId) {
  try {
    if (!srcUrl) {
      await setError(tabId, '无法获取图片地址');
      return;
    }

    const config = await chrome.storage.sync.get(DEFAULTS);
    if (!config.apiKey) {
      await setError(tabId, '请先在设置中配置 API Key');
      chrome.runtime.openOptionsPage().catch(() => {});
      return;
    }
    console.log('[图片转 Prompt] API Key 已配置');

    await chrome.storage.session.set({
      currentTask: {
        status: 'processing',
        imageUrl: srcUrl,
        timestamp: Date.now()
      }
    });
    chrome.runtime.sendMessage({ type: 'task-updated' }).catch(() => {});

    console.log('[图片转 Prompt] 开始获取图片...');
    const base64 = await fetchImageAsBase64(srcUrl);
    console.log('[图片转 Prompt] 图片获取成功，大小:', Math.round(base64.length / 1024), 'KB');

    console.log('[图片转 Prompt] 调用 Qwen-VL API...');
    const result = await callQwenVL(config, base64);
    console.log('[图片转 Prompt] API 调用成功');

    await chrome.storage.session.set({
      currentTask: {
        status: 'done',
        imageUrl: srcUrl,
        result: result,
        timestamp: Date.now()
      }
    });
    chrome.runtime.sendMessage({ type: 'task-updated' }).catch(() => {});

  } catch (err) {
    console.error('[图片转 Prompt] 处理失败:', err.message);
    await setError(tabId, err.message);
  }
}

// ==================== 消息监听 ====================
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'get-current-task') {
    chrome.storage.session.get('currentTask').then(data => {
      sendResponse(data.currentTask || null);
    }).catch(() => sendResponse(null));
    return true;
  }
});

// ==================== 工具函数 ====================

async function setError(tabId, message) {
  try {
    await chrome.storage.session.set({
      currentTask: {
        status: 'error',
        error: message,
        timestamp: Date.now()
      }
    });
    if (tabId) {
      chrome.sidePanel.open({ tabId }).catch(() => {});
    }
    chrome.runtime.sendMessage({ type: 'task-updated' }).catch(() => {});
  } catch (e) {
    console.error('[图片转 Prompt] setError 失败:', e.message);
  }
}

async function fetchImageAsBase64(url) {
  if (url.startsWith('data:')) return url;

  const response = await fetch(url, { mode: 'cors', cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`无法获取图片 (${response.status})，该网站可能限制了跨域访问`);
  }

  const blob = await response.blob();
  if (blob.size > 20 * 1024 * 1024) {
    throw new Error('图片过大（超过 20MB），请选择较小的图片');
  }

  return await blobToBase64(blob);
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('图片读取失败'));
    reader.readAsDataURL(blob);
  });
}

async function callQwenVL(config, imageBase64) {
  const systemPrompt = `你是一个专业的 AI 生图 prompt 生成专家。你的任务是根据用户提供的图片，进行极其细致的视觉分析，然后为每个主流生图模型输出精准的 prompt。

## 视觉分析要求
请从以下维度逐一提取图片信息：
1. **主体**：图片中有哪些可辨识的对象（人物/动物/物品/建筑等）
2. **主体朝向与方位**：每个主体是正面(front view)、侧面(side/profile view)、四分之三侧面(three-quarter view)、背面(back view)、仰视(upward angle)还是俯视(top-down view)
3. **人物细节**（如有人物）：性别、大致年龄、面部朝向、表情、发型发色、服饰描述、姿态动作
4. **动物细节**（如有动物）：种类、毛色/斑纹、姿态、朝向、面部表情
5. **物品细节**（如有物品）：材质、纹理、形状、颜色、新旧程度
6. **景别(Framing)**：特写(close-up)、中景(medium shot)、全景(full shot)、远景(wide shot)、大头照(headshot)、半身(half body)、全身(full body)
7. **拍摄角度(Camera Angle)**：平视(eye level)、俯拍(high angle)、仰拍(low angle)、鸟瞰(bird's eye view)、斜角(dutch angle)
8. **光线与照明**：光源方向（顺光/侧光/逆光/顶光）、光线质感（硬光/柔光/漫射光）、色温（暖/冷/中性）
9. **色彩**：主色调、色彩和谐方式（互补/类似/单色）、饱和度、明度
10. **构图**：三分法(rule of thirds)/居中(centered)/对称(symmetrical)/引导线(leading lines)/框架构图(framing)
11. **背景与环境**：景深（浅景深/深景深）、背景描述、环境氛围
12. **风格**：摄影风格/艺术风格/年代感/后期处理风格
13. **整体氛围/情绪**：静谧/动感/忧郁/欢快/神秘/庄严等

## 输出格式
严格按照以下 JSON 格式输出，不加 markdown 代码块标记：

{
  "analysis": "一句话中文概括图片内容",
  "composition": {
    "subject": "主体描述（中英文）",
    "subject_orientation": "主体朝向/方位",
    "framing": "景别",
    "camera_angle": "拍摄角度",
    "lighting": "光线描述",
    "color": "色彩描述",
    "composition_type": "构图方式",
    "mood": "氛围情绪",
    "key_elements": ["关键元素1", "关键元素2", "关键元素3"]
  },
  "models": {
    "midjourney": {
      "prompt": "英文。格式：主体+朝向+细节+环境+光线+构图+风格+氛围+相机参数。结尾带 --ar 16:9 --v 6.1 --s 250",
      "note": "适用版本说明"
    },
    "dalle3": {
      "prompt": "英文。详细自然语言段落，包含主体朝向、景别、光线、色彩、构图等完整信息"
    },
    "stable_diffusion": {
      "prompt": "英文。关键词驱动，(keyword:1.2)加权语法，包含主体朝向、光线、构图标签",
      "negative_prompt": "英文负面提示词"
    },
    "flux": {
      "prompt": "英文。简洁自然语言 + 风格标签，包含主体朝向和构图核心信息"
    },
    "tongyi_wanxiang": {
      "prompt": "中文。完整描述图片的场景、主体及其朝向、构图、光线、风格"
    }
  }
}

## 关键约束
1. 每个模型的 prompt 都必须包含主体的具体朝向/方位信息（如：front view portrait, three-quarter view of a woman, side profile of a cat）
2. 所有 prompt 用英文（通义万相可以用中文）
3. 严格 JSON 格式，不要多余文字
4. Midjourney prompt 必须包含 --ar 16:9 --v 6.1 --s 250`;

  const payload = {
    model: config.model,
    messages: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: [
          { type: 'text', text: '请仔细分析这张图片，从主体朝向、构图、光线、景别、色彩等维度逐一提取信息，然后生成各模型的 prompt' },
          { type: 'image_url', image_url: { url: imageBase64 } }
        ]
      }
    ]
  };

  console.log('[图片转 Prompt] 请求模型:', config.model);
  const response = await fetch(config.endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`API 调用失败 (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('API 返回内容为空');
  }

  // 尝试解析 JSON
  try {
    return JSON.parse(content);
  } catch {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    console.warn('[图片转 Prompt] AI 返回无法解析:', content.slice(0, 300));
    throw new Error('AI 返回格式异常，请重试或检查 API Key 是否有权限');
  }
}
