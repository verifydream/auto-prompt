
// GLM Coding Plan models
const GLM_MODELS = [
    { id: 'glm-4.6', name: 'GLM-4.6 (Fastest)' },
    { id: 'glm-4.7', name: 'GLM-4.7 (Most Capable)' },
    { id: 'glm-4.5', name: 'GLM-4.5 (Balanced)' }
];

const ACTUAL_MODELS = GLM_MODELS;

document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    document.getElementById('saveBtn').addEventListener('click', saveSettings);
});

function loadSettings() {
    chrome.storage.sync.get(['apiKey', 'enabledModels', 'selectedModel', 'showPopup'], (result) => {
        document.getElementById('apiKey').value = result.apiKey || '';
        document.getElementById('showPopup').checked = result.showPopup !== false;
        
        renderDefaultModelSelect(result.selectedModel || 'glm-4.6');
        renderModelList(result.enabledModels || ACTUAL_MODELS.map(m => m.id));
    });
}

function renderDefaultModelSelect(selectedModel) {
    const select = document.getElementById('defaultModel');
    select.innerHTML = GLM_MODELS.map(model => `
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
