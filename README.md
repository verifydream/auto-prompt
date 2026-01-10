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
- **Multiple GLM Models** — Access GLM-4.6 (fastest), GLM-4.7 (most capable), and GLM-4.5 (balanced)
- **Professional Text Enhancement** — Specially optimized system prompts for GLM models
- **Flexible Workflow** — Choose between popup mode or direct text replacement
- **GLM Coding Plan Integration** — Requires GLM Coding Plan subscription from z.ai
- **Enhancement History** — Automatically saves all enhancements with original text, enhanced text, model used, and duration
- **Error Logging** — Automatically logs all errors and failures for debugging
- **Fast Response** — Optimized for speed with max_tokens limit and appropriate temperature settings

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

### Viewing History & Logs

Click **"📝 History"** in the popup footer or go to the options page to view:
- **Enhancement History**: All your text enhancements with original text, enhanced text, model, and duration
- **Error Logs**: All errors and failures that occurred during enhancement

You can clear history and logs from the History page.

### Quick Mode (No Popup)

Enable "Direct Replace" in settings to skip the popup — your text will be enhanced and replaced automatically!

## ⚙️ Configuration

Access settings by clicking the extension icon or going to the Options page:

| Setting | Description |
|---------|-------------|
| **API Key** | GLM Coding Plan API Key (required) |
| **Default Model** | Choose your preferred GLM model (GLM-4.6 recommended for speed) |
| **Show Popup** | Toggle between popup mode and direct replacement |
| **Enabled Models** | Select which GLM models are available |

### History Management

- **Auto-save**: All enhancements are automatically saved
- **Max 100 entries**: History keeps the last 100 enhancements
- **Max 50 logs**: Error logs keep the last 50 errors
- **Manual clearing**: You can clear history and logs anytime from the History page

## 🤖 Supported Models

All models require [GLM Coding Plan](https://z.ai/subscribe) subscription:

| Model | Context | Features | Speed |
|-------|---------|----------|--------|
| GLM-4.6 | 200K | Fastest response, recommended for text enhancement | ⚡⚡⚡ |
| GLM-4.7 | 200K | Most capable, best for complex tasks | ⚡⚡ |
| GLM-4.5 | 128K | Balanced performance, good for most tasks | ⚡⚡⚡ |

**Note**: GLM-4.6 is set as default for fastest response times.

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
