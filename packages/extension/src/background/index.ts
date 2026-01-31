/**
 * Background Service Worker
 * Handles extension lifecycle, downloads, and message passing with content scripts
 */

import { MessageType, type ExtensionMessage, type ExtensionResponse, type DownloadImagePayload } from '@lib/messages';

console.log('Download My Pins: Background service worker started');

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse: (response: ExtensionResponse) => void) => {
    handleMessage(message)
      .then(sendResponse)
      .catch((error) => {
        console.error('Error handling message:', error);
        sendResponse({ success: false, error: String(error) });
      });

    // Return true to indicate we'll send response asynchronously
    return true;
  }
);

async function handleMessage(message: ExtensionMessage): Promise<ExtensionResponse> {
  switch (message.type) {
    case MessageType.PING:
      return { success: true, data: 'pong' };

    case MessageType.GET_PAGE_INFO:
      return { success: true, data: { ready: true } };

    case MessageType.DOWNLOAD_IMAGE:
      return handleDownloadImage(message.payload as DownloadImagePayload);

    default:
      return { success: false, error: `Unknown message type: ${message.type}` };
  }
}

async function handleDownloadImage(payload: DownloadImagePayload): Promise<ExtensionResponse> {
  try {
    const downloadId = await chrome.downloads.download({
      url: payload.url,
      filename: payload.filename,
      saveAs: false,
    });

    return { success: true, data: { downloadId } };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// Handle extension install/update
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Download My Pins: Extension installed');
  } else if (details.reason === 'update') {
    console.log('Download My Pins: Extension updated');
  }
});
