// Auto Prompt - Background Service Worker
// Handles context menu creation and communication

// GLM Coding Plan models
const GLM_MODELS = [
  { id: 'glm-4.6', name: 'GLM-4.6 (Fastest)' },
  { id: 'glm-4.7', name: 'GLM-4.7 (Most Capable)' },
  { id: 'glm-4.5', name: 'GLM-4.5 (Balanced)' }
];

const ACTUAL_MODELS = GLM_MODELS;

// Store selected text globally
let selectedText = '';
let sourceTabId = null;
let selectionRange = null;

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
        selectedModel: 'glm-4.6',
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
    
    // Capture the selection range info for later replacement
    selectionRange = {
      text: info.selectionText,
      frameId: info.frameId
    };
    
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
  const modelId = settings.selectedModel || 'glm-4.6';
  const apiKey = settings.apiKey || '';
  
  const systemPrompt = "You are an expert AI editor specializing in text enhancement using GLM models. Improve the following text for clarity, grammar, and style while maintaining the original meaning and intent. Keep the tone professional and engaging. Only output the improved text, no explanations.";
  
  // Show loading notification
  await showNotification(tabId, 'loading', '⏳ Enhancing text...');
  
  const startTime = Date.now();
  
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
        ],
        max_tokens: 2048,
        temperature: 0.7
      })
    });
    
    const elapsedTime = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`GLM API call completed in ${elapsedTime}s`);
    
    if (!response.ok) {
      const err = await response.json();
      console.error(`GLM API error:`, err);
      await logError('API_ERROR', `Model: ${modelId}, Error: ${JSON.stringify(err)}`);
      await showNotification(tabId, 'error', '❌ Failed to enhance text');
      return;
    }
    
    const data = await response.json();
    if (data.choices && data.choices[0] && data.choices[0].message) {
      const enhancedText = data.choices[0].message.content;
      
      // Save to history
      await saveHistory({
        originalText: text,
        enhancedText: enhancedText,
        model: modelId,
        timestamp: Date.now(),
        duration: elapsedTime
      });
      
      // Find and replace the selected text
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        func: (originalText, newText) => {
          // Try to find and replace the original text
          const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            null,
            false
          );
          
          let node;
          while (node = walker.nextNode()) {
            if (node.textContent.includes(originalText)) {
              const textNode = node;
              const before = textNode.textContent.substring(0, textNode.textContent.indexOf(originalText));
              const after = textNode.textContent.substring(textNode.textContent.indexOf(originalText) + originalText.length);
              
              const newTextNode = document.createTextNode(before + newText + after);
              textNode.parentNode.replaceChild(newTextNode, textNode);
              return true;
            }
          }
          return false;
        },
        args: [text, enhancedText]
      });
      
      await showNotification(tabId, 'success', `✅ Text enhanced! (${elapsedTime}s)`);
      return;
    }
  } catch (e) {
    console.error(`GLM API error:`, e);
    await logError('NETWORK_ERROR', `Model: ${modelId}, Error: ${e.message}`);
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
    if (sourceTabId && selectionRange) {
      chrome.scripting.executeScript({
        target: { tabId: sourceTabId },
        func: (originalText, newText) => {
          // Find and replace the original text
          const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            null,
            false
          );
          
          let node;
          while (node = walker.nextNode()) {
            if (node.textContent.includes(originalText)) {
              const textNode = node;
              const before = textNode.textContent.substring(0, textNode.textContent.indexOf(originalText));
              const after = textNode.textContent.substring(textNode.textContent.indexOf(originalText) + originalText.length);
              
              const newTextNode = document.createTextNode(before + newText + after);
              textNode.parentNode.replaceChild(newTextNode, textNode);
              return true;
            }
          }
          return false;
        },
        args: [selectionRange.text, message.text]
      });
    }
    sendResponse({ success: true });
  } else if (message.action === 'getModels') {
    sendResponse({ models: GLM_MODELS, actualModels: ACTUAL_MODELS });
  } else if (message.action === 'getHistory') {
    getHistory().then(history => sendResponse({ history }));
    return true;
  } else if (message.action === 'clearHistory') {
    clearHistory().then(() => sendResponse({ success: true }));
    return true;
  } else if (message.action === 'getLogs') {
    getLogs().then(logs => sendResponse({ logs }));
    return true;
  } else if (message.action === 'clearLogs') {
    clearLogs().then(() => sendResponse({ success: true }));
    return true;
  }
  return true;
});

// History management
async function saveHistory(entry) {
  const result = await chrome.storage.local.get(['history']);
  const history = result.history || [];
  history.unshift(entry);
  // Keep only last 100 entries
  if (history.length > 100) {
    history.pop();
  }
  await chrome.storage.local.set({ history });
}

async function getHistory() {
  const result = await chrome.storage.local.get(['history']);
  return result.history || [];
}

async function clearHistory() {
  await chrome.storage.local.set({ history: [] });
}

// Error logging
async function logError(type, message) {
  const result = await chrome.storage.local.get(['errorLogs']);
  const logs = result.errorLogs || [];
  logs.unshift({
    type,
    message,
    timestamp: Date.now()
  });
  // Keep only last 50 logs
  if (logs.length > 50) {
    logs.pop();
  }
  await chrome.storage.local.set({ errorLogs: logs });
}

async function getLogs() {
  const result = await chrome.storage.local.get(['errorLogs']);
  return result.errorLogs || [];
}

async function clearLogs() {
  await chrome.storage.local.set({ errorLogs: [] });
}

// Export for popup access
self.GLM_MODELS = GLM_MODELS;
self.ACTUAL_MODELS = ACTUAL_MODELS;
