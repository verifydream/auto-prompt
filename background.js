// Auto Prompt - Background Service Worker
// Handles context menu creation and communication

// GLM Coding Plan models
const GLM_MODELS = [
  { id: 'glm-4-plus', name: 'GLM-4-Plus' },
  { id: 'glm-4.6v', name: 'GLM-4.6V' },
  { id: 'glm-4.5', name: 'GLM-4.5' }
];

const ACTUAL_MODELS = GLM_MODELS;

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
        selectedModel: 'glm-4-plus',
        showPopup: true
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
  const modelId = settings.selectedModel || 'glm-4-plus';
  const apiKey = settings.apiKey || '';
  
  const systemPrompt = "You are an expert AI editor specializing in text enhancement using GLM models. Improve the following text for clarity, grammar, and style while maintaining the original meaning and intent. Keep the tone professional and engaging. Only output the improved text, no explanations.";
  
  // Show loading notification
  await showNotification(tabId, 'loading', '⏳ Enhancing text...');
  
  try {
    const response = await fetch('https://api.z.ai/api/coding/paas/v4/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: modelId,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: text }
        ]
      })
    });
    
    if (!response.ok) {
      const err = await response.json();
      console.error(`GLM API error:`, err);
      await showNotification(tabId, 'error', '❌ Failed to enhance text');
      return;
    }
    
    const data = await response.json();
    if (data.choices && data.choices[0] && data.choices[0].message) {
      const enhancedText = data.choices[0].message.content;
      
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
    console.error(`GLM API error:`, e);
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
    sendResponse({ models: GLM_MODELS, actualModels: ACTUAL_MODELS });
  }
  return true;
});

// Export for popup access
self.GLM_MODELS = GLM_MODELS;
self.ACTUAL_MODELS = ACTUAL_MODELS;
