# 图片转 Prompt

> 右键图片 → AI 分析 → 一键获取各模型生图 prompt

一个 Chrome / Edge 浏览器扩展，右键任意网页图片即可自动分析其构图、主体、光线、色彩等要素，生成适配 **Midjourney、DALL·E 3、Stable Diffusion、Flux、通义万相** 等主流生图模型的 prompt，一键复制使用。

---

## 功能

- **右键即用**：网页中任意图片右键 → 「获取 AI Prompt」
- **多模型适配**：一次分析，同时输出 5 个生图模型的 prompt
- **构图分析**：展示主体朝向、景别、拍摄角度、光线、色彩等专业信息
- **一键复制**：选好模型，点一下复制到剪贴板
- **历史记录**：自动保存最近 20 条分析结果，可回溯
- **隐私安全**：API Key 本地存储，图片用完即弃，不收集个人信息

## 支持的模型

| 模型 | Prompt 风格 | 适用场景 |
|---|---|---|
| **Midjourney** | 英文 + `--ar 16:9 --v 6.1 --s 250` | 直接粘贴到 Discord |
| **DALL·E 3** | 详细自然语言英文段落 | ChatGPT / API |
| **Stable Diffusion** | 关键词加权 + 负面提示词 | SDXL / SD3 / WebUI / ComfyUI |
| **Flux** | 简洁英文 + 风格标签 | Flux Pro |
| **通义万相** | 中文描述 | 阿里通义万相 |

## 快速开始

### 1. 获取 API Key

前往 [阿里云 DashScope 控制台](https://dashscope.aliyun.com) 创建 API Key。

> 当前支持模型：`qwen-vl-plus`（推荐）或 `qwen-vl-max`

### 2. 安装扩展

#### 方法一：Edge 商店安装（即将上架）
搜索「图片转 Prompt」安装。

#### 方法二：开发者模式加载（本地测试）

1. 下载本项目代码
2. 打开 Edge 浏览器，地址栏输入 `edge://extensions`
3. 开启左下角「开发人员模式」
4. 点击「加载解压缩的扩展」→ 选中项目文件夹
5. 扩展图标出现在工具栏

### 3. 配置

1. 点击工具栏扩展图标 → 打开设置
2. 填入 DashScope API Key
3. 点击「测试连接」确认可用
4. 点击「保存设置」

### 4. 使用

浏览任意网页 → 右键图片 → 选择「获取 AI Prompt」→ 侧边栏展示结果 → 点击复制使用。

## 项目结构

```
image-prompt-extension/
├── manifest.json           # 扩展清单
├── background.js           # 后台服务（右键菜单 + API 调用）
├── sidepanel.html          # 侧边栏入口
├── sidepanel.js            # 侧边栏交互逻辑
├── styles.css              # 样式
├── popup.html / popup.js   # 扩展弹出面板
├── options.html / options.js # 设置页
├── icons/
│   └── icon.svg            # 图标
└── docs/
    ├── privacy-policy.html # 隐私政策
    └── STORE_LISTING.md    # 商店上架材料
```

## 技术栈

- **Manifest V3** — 最新扩展标准
- **原生 JavaScript** — 无需构建工具
- **Qwen-VL** — 阿里云通义千问视觉模型（图片分析）
- **Chrome Extension APIs** — contextMenus / sidePanel / storage

## 隐私

- API Key 仅存储在浏览器本地加密存储中
- 图片仅在分析时发送到 DashScope API，不持久化存储
- 历史记录仅保存在本地，可随时清空
- 详见 [隐私政策](https://bajie01.github.io/image-prompt-extension/docs/privacy-policy.html)

## 上架

本项目代码可直接打包上传 [Edge Add-ons 商店](https://partner.microsoft.com)，后续也可提交 Chrome Web Store（需 $5 注册费）。商店上架所需的描述、截图建议、权限理由等材料见 `docs/STORE_LISTING.md`。

## License

MIT
