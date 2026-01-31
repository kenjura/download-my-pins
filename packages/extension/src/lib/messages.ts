/**
 * Message types and utilities for extension communication
 */

export enum MessageType {
  // General
  PING = 'PING',
  GET_PAGE_INFO = 'GET_PAGE_INFO',
  GET_DOM_ANALYSIS = 'GET_DOM_ANALYSIS',
  
  // Scanning
  SCAN_PINS = 'SCAN_PINS',
  SCAN_PROGRESS = 'SCAN_PROGRESS',
  SCAN_COMPLETE = 'SCAN_COMPLETE',
  
  // Downloading
  DOWNLOAD_IMAGE = 'DOWNLOAD_IMAGE',
  DOWNLOAD_PROGRESS = 'DOWNLOAD_PROGRESS',
  DOWNLOAD_COMPLETE = 'DOWNLOAD_COMPLETE',
  
  // Control
  PAUSE = 'PAUSE',
  RESUME = 'RESUME',
  CANCEL = 'CANCEL',
}

export interface DownloadImagePayload {
  url: string;
  filename: string;
}

export interface BoardInfo {
  username: string;
  boardName: string;
}

export interface DOMAnalysisData {
  gridFound: boolean;
  gridType: 'masonry' | 'grid' | 'unknown';
  pinContainerCount: number;
  pinImageCount: number;
  matchedSelectors: string[];
  issues: string[];
}

export interface PageInfoData {
  pageType: string;
  pageTypeName: string;
  url: string;
  isPinterest: boolean;
  isDownloadable: boolean;
  boardInfo: BoardInfo | null;
  domAnalysis: DOMAnalysisData | null;
}

export interface PinDataMessage {
  pinId: string;
  pinUrl: string;
  thumbnailUrl: string;
  highResUrl: string;
  altText?: string;
  isVideo: boolean;
}

export interface ScanPinsData {
  pinCount: number;
  pins: PinDataMessage[];
  domAnalysis: DOMAnalysisData | null;
  boardInfo: BoardInfo | null;
}

export interface ExtensionMessage {
  type: MessageType;
  payload?: DownloadImagePayload | unknown;
}

export interface ExtensionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Send a message to the background service worker
 */
export function sendMessage(message: ExtensionMessage): Promise<ExtensionResponse> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}

/**
 * Send a message to a specific tab's content script
 */
export function sendMessageToTab<T = unknown>(tabId: number, message: ExtensionMessage): Promise<ExtensionResponse<T>> {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}
