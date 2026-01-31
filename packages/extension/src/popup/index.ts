/**
 * Popup Script
 * Handles the extension popup UI and user interactions
 */

import { MessageType, sendMessageToTab, type PageInfoData, type ScanPinsData } from '@lib/messages';

// DOM Elements
const statusEl = document.getElementById('status')!;
const statusIcon = statusEl.querySelector('.status-icon')!;
const statusText = statusEl.querySelector('.status-text')!;
const controlsEl = document.getElementById('controls')!;
const notPinterestEl = document.getElementById('notPinterest')!;
const scanBtn = document.getElementById('scanBtn') as HTMLButtonElement;
const downloadBtn = document.getElementById('downloadBtn') as HTMLButtonElement;
const scanProgress = document.getElementById('scanProgress')!;
const downloadProgress = document.getElementById('downloadProgress')!;

// State
let currentTabId: number | null = null;
let discoveredPins: string[] = [];

async function init() {
  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab?.id || !tab.url) {
      showNotPinterest();
      return;
    }

    currentTabId = tab.id;

    // Check if we're on Pinterest
    if (!tab.url.includes('pinterest.com')) {
      showNotPinterest();
      return;
    }

    // Get page info from content script
    try {
      const response = await sendMessageToTab<PageInfoData>(tab.id, {
        type: MessageType.GET_PAGE_INFO,
      });

      if (response.success && response.data?.isPinterest) {
        showControls(response.data.pageType);
      } else {
        showNotPinterest();
      }
    } catch {
      // Content script might not be loaded yet
      showNotPinterest('Content script not ready. Try refreshing the page.');
    }
  } catch (error) {
    console.error('Error initializing popup:', error);
    showNotPinterest('Error initializing extension.');
  }
}

function showNotPinterest(message?: string) {
  statusIcon.textContent = '❌';
  statusText.textContent = message || 'Not on Pinterest';
  controlsEl.classList.add('hidden');
  notPinterestEl.classList.remove('hidden');
}

function showControls(pageType: string) {
  statusIcon.textContent = '✅';
  statusText.textContent = `Ready - ${pageType}`;
  controlsEl.classList.remove('hidden');
  notPinterestEl.classList.add('hidden');
}

function updateScanProgress(count: number) {
  scanProgress.classList.remove('hidden');
  const progressText = scanProgress.querySelector('.progress-text')!;
  progressText.textContent = `${count} pins found`;
}

// Used for download progress - will be implemented in Phase 5-6
export function updateDownloadProgress(current: number, total: number) {
  downloadProgress.classList.remove('hidden');
  const progressFill = downloadProgress.querySelector('.progress-fill') as HTMLElement;
  const progressText = downloadProgress.querySelector('.progress-text')!;
  
  const percent = total > 0 ? (current / total) * 100 : 0;
  progressFill.style.width = `${percent}%`;
  progressText.textContent = `${current} / ${total} downloaded`;
}

// Event Listeners
scanBtn.addEventListener('click', async () => {
  if (!currentTabId) return;

  scanBtn.disabled = true;
  scanBtn.textContent = '🔄 Scanning...';

  try {
    const response = await sendMessageToTab<ScanPinsData>(currentTabId, {
      type: MessageType.SCAN_PINS,
    });

    if (response.success && response.data) {
      discoveredPins = response.data.pins || [];
      updateScanProgress(discoveredPins.length);
      
      if (discoveredPins.length > 0) {
        downloadBtn.classList.remove('hidden');
        downloadBtn.textContent = `⬇️ Download All (${discoveredPins.length})`;
      }
    } else {
      console.error('Scan failed:', response.error);
    }
  } catch (error) {
    console.error('Error scanning pins:', error);
  } finally {
    scanBtn.disabled = false;
    scanBtn.textContent = '🔍 Scan Board';
  }
});

downloadBtn.addEventListener('click', async () => {
  // TODO: Implement download in Phase 5-6
  alert('Download functionality coming in Phase 5-6!');
});

// Initialize popup
init();
