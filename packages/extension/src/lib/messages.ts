/**
 * Message types and utilities for extension communication
 */

export enum MessageType {
  // General
  PING = 'PING',
  GET_PAGE_INFO = 'GET_PAGE_INFO',
  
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

export interface PageInfoData {
  pageType: string;
  url: string;
  isPinterest: boolean;
}

export interface ScanPinsData {
  message?: string;
  pinCount: number;
  pins: string[];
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
