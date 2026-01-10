
// Popup Logic
const ELEMENTS = {
    originalText: document.getElementById('originalText'),
    modelSelect: document.getElementById('modelSelect'),
    enhanceBtn: document.getElementById('enhanceBtn'),
    loadingIndicator: document.getElementById('loadingIndicator'),
    resultSection: document.getElementById('resultSection'),
    enhancedText: document.getElementById('enhancedText'),
    copyBtn: document.getElementById('copyBtn'),
    replaceBtn: document.getElementById('replaceBtn'),
    errorSection: document.getElementById('errorSection'),
    errorMessage: document.getElementById('errorMessage'),
    retryBtn: document.getElementById('retryBtn'),
    autoReplaceToggle: document.getElementById('autoReplaceToggle'),
    openOptions: document.getElementById('openOptions')
};

let currentSettings = {
    apiKey: '',
    enabledModels: [],
    autoReplace: false
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    await loadSettings();
    await loadModels();

    // Get selected text from background
    chrome.runtime.sendMessage({ action: 'getSelectedText' }, (response) => {
        if (response && response.text) {
            ELEMENTS.originalText.textContent = response.text;
            ELEMENTS.enhanceBtn.disabled = false;
        } else {
            ELEMENTS.originalText.textContent = 'No text selected. Select text on a webpage and use the context menu.';
            ELEMENTS.enhanceBtn.disabled = true;
        }
    });

    setupEventListeners();
});

function setupEventListeners() {
    ELEMENTS.enhanceBtn.addEventListener('click', enhanceText);
    ELEMENTS.retryBtn.addEventListener('click', enhanceText);

    ELEMENTS.copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(ELEMENTS.enhancedText.textContent).then(() => {
            showToast('Copied to clipboard!', 'success');
        });
    });

    ELEMENTS.replaceBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({
            action: 'replaceText',
            text: ELEMENTS.enhancedText.textContent
        }, () => {
            showToast('Text replaced!', 'success');
            setTimeout(() => window.close(), 1000);
        });
    });

    ELEMENTS.autoReplaceToggle.addEventListener('change', (e) => {
        chrome.storage.sync.set({ autoReplace: e.target.checked });
    });

    ELEMENTS.openOptions.addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
    });
}

async function loadSettings() {
    return new Promise((resolve) => {
        chrome.storage.sync.get(['apiKey', 'enabledModels', 'autoReplace'], (result) => {
            currentSettings = result;
            ELEMENTS.autoReplaceToggle.checked = result.autoReplace || false;
            resolve();
        });
    });
}

async function loadModels() {
    return new Promise((resolve) => {
        chrome.runtime.sendMessage({ action: 'getModels' }, (response) => {
            const models = response.models || [];
            
            // Get saved selected model
            chrome.storage.sync.get(['selectedModel'], (result) => {
                const selectedModel = result.selectedModel || 'auto';
                
                ELEMENTS.modelSelect.innerHTML = models
                    .map(m => `<option value="${m.id}" ${m.id === selectedModel ? 'selected' : ''}>${m.name}</option>`)
                    .join('');
                resolve();
            });
        });
    });
}

async function enhanceText() {
    // UI State: Loading
    ELEMENTS.enhanceBtn.disabled = true;
    ELEMENTS.loadingIndicator.classList.remove('hidden');
    ELEMENTS.resultSection.classList.add('hidden');
    ELEMENTS.errorSection.classList.add('hidden');

    const text = ELEMENTS.originalText.textContent;
    const modelId = ELEMENTS.modelSelect.value;

    // Prepare System Prompt
    const systemPrompt = "You are an expert AI editor specializing in text enhancement using GLM models. Improve the following text for clarity, grammar, and style while maintaining the original meaning and intent. Keep the tone professional and engaging. Only output the improved text, no explanations.";

    try {
        const enhanced = await callGLMCoding(text, modelId, systemPrompt);

        // UI State: Success
        ELEMENTS.enhancedText.textContent = enhanced;
        ELEMENTS.resultSection.classList.remove('hidden');

        if (ELEMENTS.autoReplaceToggle.checked) {
            ELEMENTS.replaceBtn.click();
        }

    } catch (error) {
        // UI State: Error
        ELEMENTS.errorSection.classList.remove('hidden');
        ELEMENTS.errorMessage.textContent = error.message || 'Failed to enhance text. Please try again.';
    } finally {
        ELEMENTS.loadingIndicator.classList.add('hidden');
        ELEMENTS.enhanceBtn.disabled = false;
    }
}

async function callGLMCoding(text, model, systemPrompt) {
    try {
        const response = await fetch('https://api.z.ai/api/coding/paas/v4/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentSettings.apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: text }
                ]
            })
        });

        if (!response.ok) {
            const err = await response.json();
            console.error(`GLM API error:`, err);
            throw new Error(err.error?.message || 'Failed to enhance text. Please check your API key and try again.');
        }

        const data = await response.json();
        if (data.choices && data.choices[0] && data.choices[0].message) {
            return data.choices[0].message.content;
        }

        throw new Error('Invalid response from GLM API');
    } catch (e) {
        console.error(`GLM API error:`, e);
        throw e;
    }
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Trigger reflow
    toast.offsetHeight;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
