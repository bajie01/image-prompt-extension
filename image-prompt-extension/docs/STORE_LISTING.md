# 商店上架材料

## 一、基础信息

| 字段 | 内容 |
|---|---|
| **扩展名称** | 图片转 Prompt |
| **英文名称** | Image to Prompt |
| **版本号** | 1.0.0 |
| **分类** | 生产率 / Productivity |
| **语言** | 中文（简体）、English |

---

## 二、简短描述

### 中文（最多 100 字）
> 右键点击网页中的图片，一键生成适配 Midjourney、DALL·E 3、Stable Diffusion、Flux、通义万相的生图 prompt。支持阿里云 DashScope API。

### English（up to 100 characters）
> Right-click any image to generate AI image prompts for Midjourney, DALL·E 3, Stable Diffusion, Flux & more.

---

## 三、详细描述

### 中文
**图片转 Prompt** — 右键图片，即刻获得专业级 AI 生图提示词。

你是否遇到过这样的场景：看到一张喜欢的图片，想用 AI 生成类似风格的作品，却不知道如何写出高质量的 prompt？这个扩展就是为你准备的。

#### 核心功能
- 在任意网页中右键点击图片，选择「获取 AI Prompt」
- AI 自动分析图片的构图、主体、光线、色彩、风格等要素
- 同时输出适配以下模型的 prompt：

| 模型 | 特点 |
|---|---|
| Midjourney | 带 --ar 16:9 --v 6.1 --s 250 参数，可直接粘贴到 Discord |
| DALL·E 3 | 详细自然语言描述，适合 ChatGPT |
| Stable Diffusion | 关键词加权 + 负面提示词 |
| Flux | 简洁风格标签式 prompt |
| 通义万相 | 中文 prompt，国内用户友好 |

#### 使用流程
1. 前往阿里云 DashScope 控制台获取 API Key
2. 在扩展设置页填入 API Key
3. 浏览任意网页，右键图片 → 获取 AI Prompt
4. 侧边栏即展示各模型 prompt，一键复制使用

#### 隐私安全
- 您的 API Key 仅存储在本地浏览器中
- 图片仅发送到 DashScope API 用于当次分析，不存储
- 历史记录仅保留在本地，可随时清除

#### 适用人群
- AI 绘画爱好者（Midjourney / SD / Flux 玩家）
- 设计师与创意工作者
- AI 应用开发者

### English

**Image to Prompt** — Right-click any image and get professional AI image generation prompts instantly.

#### Core Features
- Right-click any image on any webpage
- AI analyzes composition, subject, lighting, colors, and style
- Generate prompts for 5 major AI image models simultaneously

#### Supported Models
- **Midjourney** – with --ar 16:9 --v 6.1 --s 250 parameters
- **DALL·E 3** – detailed natural language descriptions
- **Stable Diffusion** – keyword-weighted with negative prompts
- **Flux** – concise style-tagged prompts
- **Tongyi Wanxiang** – Chinese language prompts

#### How It Works
1. Get a DashScope API key from Alibaba Cloud
2. Enter the key in the extension settings
3. Right-click any image → "Get AI Prompt"
4. Copy the generated prompt and use it in your favorite AI image generator

#### Privacy
- API keys are stored locally in your browser
- Images are sent to DashScope API for one-time analysis only
- History is stored locally and can be cleared at any time

---

## 四、权限说明（提交时需填写）

### contextMenus

| 项目 | 内容 |
|---|---|
| **权限** | contextMenus |
| **中文理由** | 需要在图片的右键菜单中添加「获取 AI Prompt」入口，方便用户快速操作 |
| **英文理由** | Required to add a "Get AI Prompt" option to the image right-click context menu |

### storage

| 项目 | 内容 |
|---|---|
| **权限** | storage |
| **中文理由** | 存储用户的 API Key 设置（chrome.storage.sync）和本地分析历史记录（chrome.storage.local） |
| **英文理由** | Stores user's API Key configuration (chrome.storage.sync) and local analysis history (chrome.storage.local) |

### sidePanel

| 项目 | 内容 |
|---|---|
| **权限** | sidePanel |
| **中文理由** | 在浏览器侧边栏中展示 AI 生成的 prompt 结果，提供多模型 Tab 切换和一键复制功能 |
| **英文理由** | Opens a side panel to display AI-generated prompts with multi-model tabs and one-click copy |

### <all_urls>

| 项目 | 内容 |
|---|---|
| **权限** | <all_urls> |
| **中文理由** | 需要读取用户右键点击的图片数据（图片字节流），将其转换为 base64 后发送到 AI API 进行视觉分析。扩展不会读取或访问其他页面内容 |
| **英文理由** | Required to read the image data (byte stream) that the user right-clicks on, convert it to base64, and send it to the AI API for visual analysis. The extension does not read or access any other page content |

---

## 五、隐私政策

您的隐私政策页面需要托管在可公开访问的 URL 上。

### 托管方式（推荐）

**方式一：GitHub Pages（推荐）**
1. 将项目推送到 GitHub 仓库
2. 进入仓库 Settings → Pages
3. 选择 main 分支，目录选 /docs
4. 隐私政策地址：`https://<用户名>.github.io/<仓库名>/privacy-policy.html`

**方式二：Vercel / Netlify**
直接将 docs 文件夹拖入部署即可。

### 隐私政策 URL 模板

```
https://<你的用户名>.github.io/<仓库名>/privacy-policy.html
```

隐私政策文件已生成在：`docs/privacy-policy.html`

---

## 六、截图上架要求

Edge Add-ons 要求至少 1 张截图，推荐 3-5 张。

| 要求 | 规格 |
|---|---|
| 尺寸 | **1280×800 像素** |
| 格式 | PNG 或 JPEG |
| 内容 | 展示扩展在实际使用中的界面 |

### 建议截图内容

1. **截图 1**：右键菜单 → 显示「获取 AI Prompt」菜单项
2. **截图 2**：侧边栏 → 显示各模型 prompt 的效果（Midjourney / DALL·E 等 Tab 切换状态）
3. **截图 3**：设置页 → 显示 API Key 配置界面

---

## 七、图标包

已在 `icons/icon.svg` 中。商店要求提供 128×128 像素图标。

如果商店要求 PNG 格式的图标，可以将 SVG 转换为 PNG。

---

## 八、Edge 提交检查清单

```
[ ] 扩展名：图片转 Prompt
[ ] 简短描述（中英文）
[ ] 详细描述（中英文）
[ ] 隐私政策 URL（已提供内容，需托管）
[ ] 权限理由说明（已提供）
[ ] 截图 1280×800（需自行截取）
[ ] 图标 128×128
[ ] 分类：生产率
[ ] 语言：简体中文
[ ] 将扩展打包为 .zip 文件
```

打包命令：
```bash
cd image-prompt-extension
zip -r ../image-prompt-extension.zip . -x "*.git*" -x "docs/*"
```
