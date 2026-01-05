
// Free models from background (will fetch dynamically or use shared constant if I could import, but separate contexts)
// Duplicating for simplicity in options
const FREE_MODELS = [
    { id: 'auto', name: '🔄 Auto (Best Available)' },
    { id: 'mistralai/devstral-2512:free', name: 'Mistral Devstral' },
    { id: 'qwen/qwen3-coder:free', name: 'Qwen 3 Coder' },
    { id: 'z-ai/glm-4.5-air:free', name: 'GLM 4.5 Air' },
    { id: 'deepseek/deepseek-r1-0528:free', name: 'DeepSeek R1' },
    { id: 'google/gemini-2.0-flash-exp:free', name: 'Google Gemini 2.0 Flash' },
    { id: 'xiaomi/mimo-v2-flash:free', name: 'Xiaomi MiMo V2 Flash' },
    { id: 'openai/gpt-oss-120b:free', name: 'GPT OSS 120B' },
    { id: 'mistralai/mistral-7b-instruct:free', name: 'Mistral 7B Instruct' },
    { id: 'openai/gpt-oss-20b:free', name: 'GPT OSS 20B' },
    { id: 'qwen/qwen3-4b:free', name: 'Qwen 3 4B' }
];

// Get actual models (exclude 'auto' for checkboxes)
const ACTUAL_MODELS = FREE_MODELS.filter(m => m.id !== 'auto');

document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    document.getElementById('saveBtn').addEventListener('click', saveSettings);
});

function loadSettings() {
    chrome.storage.sync.get(['apiKey', 'enabledModels', 'selectedModel', 'showPopup'], (result) => {
        document.getElementById('apiKey').value = result.apiKey || '';
        document.getElementById('showPopup').checked = result.showPopup !== false; // Default true
        
        renderDefaultModelSelect(result.selectedModel || 'auto');
        renderModelList(result.enabledModels || ACTUAL_MODELS.map(m => m.id));
    });
}

function renderDefaultModelSelect(selectedModel) {
    const select = document.getElementById('defaultModel');
    select.innerHTML = FREE_MODELS.map(model => `
        <option value="${model.id}" ${selectedModel === model.id ? 'selected' : ''}>${model.name}</option>
    `).join('');
}

function renderModelList(enabledModelIds) {
    const container = document.getElementById('modelList');
    container.innerHTML = ACTUAL_MODELS.map(model => `
    <div class="checkbox-item">
      <input type="checkbox" id="${model.id}" value="${model.id}" ${enabledModelIds.includes(model.id) ? 'checked' : ''}>
      <label for="${model.id}">${model.name}</label>
    </div>
  `).join('');
}

function saveSettings() {
    const apiKey = document.getElementById('apiKey').value;
    const selectedModel = document.getElementById('defaultModel').value;
    const showPopup = document.getElementById('showPopup').checked;
    const checkboxes = document.querySelectorAll('#modelList input[type="checkbox"]');
    const enabledModels = Array.from(checkboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value);

    chrome.storage.sync.set({ apiKey, enabledModels, selectedModel, showPopup }, () => {
        const btn = document.getElementById('saveBtn');
        const originalText = btn.textContent;
        btn.textContent = 'Saved!';
        btn.style.background = '#10b981';
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '#667eea';
        }, 1500);
    });
}
