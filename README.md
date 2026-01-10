<p align="center">
  <img src="icons/icon-128.png" alt="Auto Prompt Logo" width="128" height="128">
</p>

 <h1 align="center">Auto Prompt</h1>

<p align="center">
  <strong>GLM AI-Powered Text Enhancement for Chrome</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#installation">Installation</a> •
  <a href="#usage">Usage</a> •
  <a href="#configuration">Configuration</a> •
  <a href="#supported-models">Models</a> •
  <a href="#license">License</a>
</p>

---

## ✨ Features

- **One-Click Enhancement** — Select any text, right-click, and instantly improve it with GLM AI
- **Multiple GLM Models** — Access GLM-4-Plus, GLM-4.6V, and GLM-4.5 from Zhipu AI
- **Professional Text Enhancement** — Specially optimized system prompts for GLM models
- **Flexible Workflow** — Choose between popup mode or direct text replacement
- **GLM Coding Plan Integration** — Requires GLM Coding Plan subscription from z.ai

## 📦 Installation

### Prerequisites

1. Subscribe to [GLM Coding Plan](https://z.ai/subscribe) on z.ai
2. Get your API key from [API Keys](https://z.ai/manage-apikey/apikey-list) page

### From Source (Developer Mode)

1. Clone this repository:
   ```bash
   git clone https://github.com/verifydream/auto-prompt.git
   ```

2. Open Chrome and navigate to `chrome://extensions`

3. Enable **Developer mode** (toggle in top-right corner)

4. Click **Load unpacked** and select the cloned folder

5. Click the extension icon and paste your GLM Coding Plan API key in settings

6. The extension is now ready to use!

## 🚀 Usage

1. **Select text** on any webpage
2. **Right-click** to open the context menu
3. Click **"✨ Auto Prompt - Enhance Text"**
4. Choose your preferred GLM model
5. Click **Enhance** and get your improved text

### Quick Mode (No Popup)

Enable "Direct Replace" in settings to skip the popup — your text will be enhanced and replaced automatically!

## ⚙️ Configuration

Access settings by clicking the extension icon or going to the Options page:

| Setting | Description |
|---------|-------------|
| **API Key** | GLM Coding Plan API Key (required) |
| **Default Model** | Choose your preferred GLM model |
| **Show Popup** | Toggle between popup mode and direct replacement |
| **Enabled Models** | Select which GLM models are available |

## 🤖 Supported Models

All models require [GLM Coding Plan](https://z.ai/subscribe) subscription:

| Model | Context | Features |
|-------|---------|----------|
| GLM-4-Plus | 200K+ | Most capable, best for complex tasks |
| GLM-4.6V | 128K | Vision model with multimodal capabilities |
| GLM-4.5 | 128K | Balanced performance, good for most tasks |

## 🔒 Privacy

- Your text is sent directly to Zhipu AI's GLM API
- No data is stored on external servers
- All settings are saved locally in Chrome storage

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/verifydream">verifydream</a>
</p>
