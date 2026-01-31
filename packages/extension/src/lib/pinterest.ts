/**
 * Pinterest URL parsing and page type detection utilities
 */

export enum PinterestPageType {
  UNKNOWN = 'unknown',
  HOME = 'home',
  BOARD = 'board',
  USER_PINS = 'user-pins',
  USER_SAVED = 'user-saved',
  USER_PROFILE = 'user-profile',
  PIN_DETAIL = 'pin-detail',
  SEARCH = 'search',
}

/**
 * Determine the type of Pinterest page from a URL
 */
export function getPageType(url: string): PinterestPageType {
  try {
    const parsed = new URL(url);
    
    if (!parsed.hostname.includes('pinterest.com')) {
      return PinterestPageType.UNKNOWN;
    }

    const path = parsed.pathname;

    // Home page
    if (path === '/' || path === '') {
      return PinterestPageType.HOME;
    }

    // Pin detail page: /pin/123456789/
    if (path.match(/^\/pin\/\d+\/?$/)) {
      return PinterestPageType.PIN_DETAIL;
    }

    // Search page: /search/pins/?q=...
    if (path.startsWith('/search/')) {
      return PinterestPageType.SEARCH;
    }

    // User pages: /<username>/...
    const pathParts = path.split('/').filter(Boolean);
    
    if (pathParts.length === 1) {
      // Just username: /<username>/
      return PinterestPageType.USER_PROFILE;
    }

    if (pathParts.length >= 2) {
      const secondPart = pathParts[1];

      // User pins: /<username>/pins/
      if (secondPart === 'pins') {
        return PinterestPageType.USER_PINS;
      }

      // User saved: /<username>/_saved/
      if (secondPart === '_saved') {
        return PinterestPageType.USER_SAVED;
      }

      // Board: /<username>/<board-name>/
      // This is the most common case for boards
      return PinterestPageType.BOARD;
    }

    return PinterestPageType.UNKNOWN;
  } catch {
    return PinterestPageType.UNKNOWN;
  }
}

/**
 * Check if URL is a Pinterest board page
 */
export function isPinterestBoardPage(url: string): boolean {
  const pageType = getPageType(url);
  return pageType === PinterestPageType.BOARD;
}

/**
 * Check if URL is a Pinterest user pins page
 */
export function isPinterestPinsPage(url: string): boolean {
  const pageType = getPageType(url);
  return pageType === PinterestPageType.USER_PINS || pageType === PinterestPageType.USER_SAVED;
}

/**
 * Check if the page is a valid target for pin downloading
 */
export function isDownloadablePage(url: string): boolean {
  const pageType = getPageType(url);
  return [
    PinterestPageType.BOARD,
    PinterestPageType.USER_PINS,
    PinterestPageType.USER_SAVED,
    PinterestPageType.SEARCH,
  ].includes(pageType);
}

/**
 * Extract username and board name from a board URL
 */
export function parseBoardUrl(url: string): { username: string; boardName: string } | null {
  try {
    const parsed = new URL(url);
    const pathParts = parsed.pathname.split('/').filter(Boolean);

    if (pathParts.length >= 2) {
      return {
        username: pathParts[0],
        boardName: pathParts[1],
      };
    }

    return null;
  } catch {
    return null;
  }
}
