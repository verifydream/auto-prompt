// Auto Prompt - Background Service Worker
// Handles context menu creation and communication

// Free models from OpenRouter (in priority order for auto mode)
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

// Get actual models (exclude 'auto' for API calls)
const ACTUAL_MODELS = FREE_MODELS.filter(m => m.id !== 'auto');

// Store selected text globally
let selectedText = '';
let sourceTabId = null;

// Create context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'autoPrompt',
    title: '✨ Auto Prompt - Enhance Text',
    contexts: ['selection']
  });

  // Initialize default settings
  chrome.storage.sync.get(['enabledModels', 'autoReplace', 'apiKey', 'selectedModel', 'showPopup'], (result) => {
    if (!result.enabledModels) {
      chrome.storage.sync.set({
        enabledModels: ACTUAL_MODELS.map(m => m.id),
        autoReplace: false,
        apiKey: '',
        selectedModel: 'auto', // Default to auto
        showPopup: true // Default show popup
      });
    }
  });
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'autoPrompt' && info.selectionText) {
    selectedText = info.selectionText;
    sourceTabId = tab.id;
    
    // Check if user wants popup or direct replace
    const settings = await chrome.storage.sync.get(['showPopup', 'selectedModel', 'enabledModels', 'apiKey']);
    
    if (settings.showPopup) {
      // Open popup window for user to choose model
      chrome.windows.create({
        url: chrome.runtime.getURL('popup/popup.html?mode=enhance'),
        type: 'popup',
        width: 500,
        height: 600,
        focused: true
      });
    } else {
      // Direct replace without popup
      await directEnhanceAndReplace(info.selectionText, tab.id, settings);
    }
  }
});

// Direct enhance and replace (no popup mode)
async function directEnhanceAndReplace(text, tabId, settings) {
  const modelId = settings.selectedModel || 'auto';
  const enabledModels = settings.enabledModels || ACTUAL_MODELS.map(m => m.id);
  const apiKey = settings.apiKey || '';
  
  // Determine which models to try
  let modelsToTry = [];
  if (modelId === 'auto') {
    modelsToTry = enabledModels;
  } else {
    modelsToTry = [modelId, ...enabledModels.filter(m => m !== modelId)];
  }
  
  const systemPrompt = "You are an expert AI editor. Improve the following text for clarity, grammar, and style. Keep the tone professional but engaging. Only output the improved text, no explanations.";
  
  // Show loading notification
  await showNotification(tabId, 'loading', '⏳ Enhancing text...');
  
  for (const currentModel of modelsToTry) {
    try {
      if (!currentModel || currentModel === 'auto') continue;
      
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://github.com/ide-antigravity/auto-prompt',
          'X-Title': 'Auto Prompt Extension'
        },
        body: JSON.stringify({
          model: currentModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: text }
          ]
        })
      });
      
      if (!response.ok) {
        const err = await response.json();
        console.warn(`Model ${currentModel} failed:`, err);
        continue;
      }
      
      const data = await response.json();
      if (data.choices && data.choices[0] && data.choices[0].message) {
        const enhancedText = data.choices[0].message.content;
        
        // Replace text in page
        await chrome.scripting.executeScript({
          target: { tabId: tabId },
          func: (newText) => {
            const selection = window.getSelection();
            if (selection.rangeCount > 0) {
              const range = selection.getRangeAt(0);
              range.deleteContents();
              range.insertNode(document.createTextNode(newText));
            }
          },
          args: [enhancedText]
        });
        
        await showNotification(tabId, 'success', '✅ Text enhanced!');
        return;
      }
    } catch (e) {
      console.warn(`Model ${currentModel} error:`, e);
    }
  }
  
  await showNotification(tabId, 'error', '❌ Failed to enhance text');
}

// Show notification in page
async function showNotification(tabId, type, message) {
  await chrome.scripting.executeScript({
    target: { tabId: tabId },
    func: (type, message) => {
      // Remove existing notification
      const existing = document.getElementById('auto-prompt-notification');
      if (existing) existing.remove();
      
      const notification = document.createElement('div');
      notification.id = 'auto-prompt-notification';
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        font-size: 14px;
        z-index: 999999;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        transition: opacity 0.3s;
        ${type === 'loading' ? 'background: #1a1a2e; color: #fff;' : ''}
        ${type === 'success' ? 'background: #10b981; color: #fff;' : ''}
        ${type === 'error' ? 'background: #ef4444; color: #fff;' : ''}
      `;
      notification.textContent = message;
      document.body.appendChild(notification);
      
      if (type !== 'loading') {
        setTimeout(() => {
          notification.style.opacity = '0';
          setTimeout(() => notification.remove(), 300);
        }, 2000);
      }
    },
    args: [type, message]
  });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getSelectedText') {
    sendResponse({ text: selectedText, tabId: sourceTabId });
  } else if (message.action === 'replaceText') {
    // Replace text in the original page
    if (sourceTabId) {
      chrome.scripting.executeScript({
        target: { tabId: sourceTabId },
        func: (newText) => {
          const selection = window.getSelection();
          if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            range.deleteContents();
            range.insertNode(document.createTextNode(newText));
          }
        },
        args: [message.text]
      });
    }
    sendResponse({ success: true });
  } else if (message.action === 'getModels') {
    sendResponse({ models: FREE_MODELS, actualModels: ACTUAL_MODELS });
  }
  return true;
});

// Export for popup access
self.FREE_MODELS = FREE_MODELS;
self.ACTUAL_MODELS = ACTUAL_MODELS;
