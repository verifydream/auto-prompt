// History and Logs Page
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    loadLogs();
    setupEventListeners();
});

function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = e.target.dataset.tab;
            switchTab(tabName);
        });
    });

    document.getElementById('clearHistoryBtn').addEventListener('click', clearAllHistory);
    document.getElementById('clearLogsBtn').addEventListener('click', clearAllLogs);
}

function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabName}Content`);
    });
}

async function loadHistory() {
    const result = await chrome.storage.local.get(['history']);
    const history = result.history || [];
    const historyList = document.getElementById('historyList');

    if (history.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <p>No enhancement history yet</p>
                <p>Enhance some text to see your history here!</p>
            </div>
        `;
        return;
    }

    historyList.innerHTML = history.map(item => `
        <div class="history-item">
            <div class="history-header">
                <div>
                    <span class="history-model">${item.model}</span>
                    <span class="history-duration">${item.duration}s</span>
                </div>
                <div class="history-meta">${formatDate(item.timestamp)}</div>
            </div>
            <div class="history-text-box">
                <div class="history-label">Original Text:</div>
                <div class="history-content">${escapeHtml(item.originalText)}</div>
            </div>
            <div class="history-text-box">
                <div class="history-label">Enhanced Text:</div>
                <div class="history-content">${escapeHtml(item.enhancedText)}</div>
            </div>
        </div>
    `).join('');
}

async function loadLogs() {
    const result = await chrome.storage.local.get(['errorLogs']);
    const logs = result.errorLogs || [];
    const logsList = document.getElementById('logsList');

    if (logs.length === 0) {
        logsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">✅</div>
                <p>No errors logged yet</p>
                <p>Everything is working smoothly!</p>
            </div>
        `;
        return;
    }

    logsList.innerHTML = logs.map(log => `
        <div class="error-item">
            <div class="error-type">${log.type}</div>
            <div class="error-message">${escapeHtml(log.message)}</div>
            <div class="error-time">${formatDate(log.timestamp)}</div>
        </div>
    `).join('');
}

async function clearAllHistory() {
    if (confirm('Are you sure you want to clear all history?')) {
        await chrome.storage.local.set({ history: [] });
        loadHistory();
    }
}

async function clearAllLogs() {
    if (confirm('Are you sure you want to clear all logs?')) {
        await chrome.storage.local.set({ errorLogs: [] });
        loadLogs();
    }
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
