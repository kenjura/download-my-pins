/**
 * Content Script
 * Injected into Pinterest pages to scan for pins and extract image URLs
 */

import { MessageType } from '@lib/messages';
import { isPinterestBoardPage, isPinterestPinsPage, getPageType } from '@lib/pinterest';

console.log('Download My Pins: Content script loaded');

// Notify background script that content script is ready
async function init() {
  const pageType = getPageType(window.location.href);
  
  console.log('Download My Pins: Page type detected:', pageType);
  
  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === MessageType.SCAN_PINS) {
      handleScanPins()
        .then(sendResponse)
        .catch((error) => {
          console.error('Error scanning pins:', error);
          sendResponse({ success: false, error: String(error) });
        });
      return true;
    }
    
    if (message.type === MessageType.GET_PAGE_INFO) {
      sendResponse({
        success: true,
        data: {
          pageType,
          url: window.location.href,
          isPinterest: isPinterestBoardPage(window.location.href) || isPinterestPinsPage(window.location.href),
        },
      });
      return true;
    }
  });
}

async function handleScanPins(): Promise<{ success: boolean; data?: unknown; error?: string }> {
  // TODO: Implement pin scanning in Phase 2-4
  console.log('Download My Pins: Scan pins requested (not yet implemented)');
  
  return {
    success: true,
    data: {
      message: 'Pin scanning not yet implemented. See Phase 2-4 in TODO.md',
      pinCount: 0,
      pins: [],
    },
  };
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
