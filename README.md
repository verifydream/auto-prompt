<p align="center">
  <img src="icons/icon-128.png" alt="Auto Prompt Logo" width="128" height="128">
</p>

<h1 align="center">Auto Prompt</h1>

<p align="center">
  <strong>AI-Powered Text Enhancement for Chrome</strong>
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

- **One-Click Enhancement** — Select any text, right-click, and instantly improve it with AI
- **Multiple Free AI Models** — Access 10+ free models from OpenRouter
- **Smart Auto Mode** — Automatically selects the best available model with fallback support
- **Flexible Workflow** — Choose between popup mode or direct text replacement
- **No API Key Required** — Works out of the box with free models (optional API key for higher limits)

## 📦 Installation

### From Source (Developer Mode)

1. Clone this repository:
   ```bash
   git clone https://github.com/verifydream/auto-prompt.git
   ```

2. Open Chrome and navigate to `chrome://extensions`

3. Enable **Developer mode** (toggle in top-right corner)

4. Click **Load unpacked** and select the cloned folder

5. The extension is now ready to use!

## 🚀 Usage

1. **Select text** on any webpage
2. **Right-click** to open the context menu
3. Click **"✨ Auto Prompt - Enhance Text"**
4. Choose your preferred AI model (or use Auto)
5. Click **Enhance** and get your improved text

### Quick Mode (No Popup)

Enable "Direct Replace" in settings to skip the popup — your text will be enhanced and replaced automatically!

## ⚙️ Configuration

Access settings by clicking the extension icon or going to the Options page:

| Setting | Description |
|---------|-------------|
| **API Key** | Optional OpenRouter API key for higher rate limits |
| **Default Model** | Choose your preferred AI model or use Auto |
| **Show Popup** | Toggle between popup mode and direct replacement |
| **Enabled Models** | Select which models are available for auto-fallback |

## 🤖 Supported Models

All models are **free** via [OpenRouter](https://openrouter.ai):

| Model | Provider |
|-------|----------|
| Devstral | Mistral AI |
| Qwen 3 Coder | Alibaba |
| GLM 4.5 Air | Zhipu AI |
| DeepSeek R1 | DeepSeek |
| Gemini 2.0 Flash | Google |
| MiMo V2 Flash | Xiaomi |
| GPT OSS 120B | OpenAI |
| Mistral 7B Instruct | Mistral AI |
| GPT OSS 20B | OpenAI |
| Qwen 3 4B | Alibaba |

> **Auto Mode**: Automatically tries models in order until one succeeds. Perfect for handling rate limits and outages.

## 🔒 Privacy

- Your text is sent directly to OpenRouter's API
- No data is stored on external servers
- All settings are saved locally in Chrome storage

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/verifydream">verifydream</a>
</p>
