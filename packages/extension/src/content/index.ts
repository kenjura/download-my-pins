/**
 * Content Script
 * Injected into Pinterest pages to scan for pins and extract image URLs
 */

import { MessageType } from '@lib/messages';
import { 
  isPinterestBoardPage, 
  isPinterestPinsPage, 
  getPageType,
  isDownloadablePage,
  parseBoardUrl,
  PinterestPageType,
} from '@lib/pinterest';
import {
  extractAllPins,
  analyzeDOMStructure,
  waitForPins,
  type PinData,
  type DOMAnalysisResult,
} from '@lib/dom-analysis';

console.log('Download My Pins: Content script loaded');

// State
let discoveredPins: PinData[] = [];
let domAnalysis: DOMAnalysisResult | null = null;

// Notify background script that content script is ready
async function init() {
  const pageType = getPageType(window.location.href);
  const isValidPage = isDownloadablePage(window.location.href);
  
  console.log('Download My Pins: Page type detected:', pageType);
  console.log('Download My Pins: Is downloadable page:', isValidPage);
  
  // Perform initial DOM analysis if on a valid page
  if (isValidPage) {
    // Wait for page to settle
    setTimeout(() => {
      domAnalysis = analyzeDOMStructure();
      console.log('Download My Pins: DOM analysis:', domAnalysis);
    }, 1000);
  }
  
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
      const boardInfo = parseBoardUrl(window.location.href);
      sendResponse({
        success: true,
        data: {
          pageType,
          pageTypeName: getPageTypeName(pageType),
          url: window.location.href,
          isPinterest: isPinterestBoardPage(window.location.href) || isPinterestPinsPage(window.location.href),
          isDownloadable: isValidPage,
          boardInfo,
          domAnalysis,
        },
      });
      return true;
    }
    
    if (message.type === MessageType.GET_DOM_ANALYSIS) {
      domAnalysis = analyzeDOMStructure();
      sendResponse({
        success: true,
        data: domAnalysis,
      });
      return true;
    }
  });
}

/**
 * Get a human-readable name for the page type
 */
function getPageTypeName(pageType: PinterestPageType): string {
  const names: Record<PinterestPageType, string> = {
    [PinterestPageType.UNKNOWN]: 'Unknown Page',
    [PinterestPageType.HOME]: 'Home Feed',
    [PinterestPageType.BOARD]: 'Board',
    [PinterestPageType.USER_PINS]: 'User Pins',
    [PinterestPageType.USER_SAVED]: 'Saved Pins',
    [PinterestPageType.USER_PROFILE]: 'User Profile',
    [PinterestPageType.PIN_DETAIL]: 'Pin Detail',
    [PinterestPageType.SEARCH]: 'Search Results',
  };
  return names[pageType] || 'Unknown';
}

/**
 * Handle the scan pins request from popup
 */
async function handleScanPins(): Promise<{ success: boolean; data?: unknown; error?: string }> {
  console.log('Download My Pins: Starting pin scan...');
  
  try {
    // Wait for pins to be present in DOM
    await waitForPins(5000);
    
    // Perform DOM analysis
    domAnalysis = analyzeDOMStructure();
    console.log('Download My Pins: DOM analysis results:', domAnalysis);
    
    // Extract all pins
    discoveredPins = extractAllPins();
    console.log(`Download My Pins: Found ${discoveredPins.length} pins`);
    
    // Log first few pins for debugging
    if (discoveredPins.length > 0) {
      console.log('Download My Pins: Sample pins:', discoveredPins.slice(0, 3));
    }
    
    return {
      success: true,
      data: {
        pinCount: discoveredPins.length,
        pins: discoveredPins,
        domAnalysis,
        boardInfo: parseBoardUrl(window.location.href),
      },
    };
  } catch (error) {
    console.error('Download My Pins: Scan error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
