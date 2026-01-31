/**
 * Pinterest DOM Analysis Module
 * Utilities for analyzing Pinterest's DOM structure and extracting pin data
 */

/**
 * Pinterest image URL resolution tiers
 * Pinterest uses predictable URL patterns for different image sizes
 */
export const IMAGE_RESOLUTIONS = {
  // From lowest to highest quality
  TINY: '60x60',
  SMALL: '236x',
  MEDIUM: '474x',
  LARGE: '736x',
  XLARGE: '1200x',
  ORIGINAL: 'originals',
} as const;

/**
 * Resolution priority order (highest quality first)
 */
export const RESOLUTION_PRIORITY = [
  IMAGE_RESOLUTIONS.ORIGINAL,
  IMAGE_RESOLUTIONS.XLARGE,
  IMAGE_RESOLUTIONS.LARGE,
  IMAGE_RESOLUTIONS.MEDIUM,
  IMAGE_RESOLUTIONS.SMALL,
  IMAGE_RESOLUTIONS.TINY,
] as const;

/**
 * Pinterest CDN domains
 */
export const PINTEREST_CDN_DOMAINS = [
  'i.pinimg.com',
  'pinimg.com',
  's-media-cache-ak0.pinimg.com',
] as const;

/**
 * Known Pinterest DOM selectors for pin elements
 * Pinterest uses React and dynamically generates class names,
 * but some patterns are stable
 */
export const PIN_SELECTORS = {
  // Main pin container - Pinterest wraps pins in divs with data attributes
  PIN_CONTAINER: '[data-test-id="pin"]',
  PIN_CONTAINER_ALT: '[data-test-id="pinWrapper"]',
  
  // Pin link elements
  PIN_LINK: 'a[href^="/pin/"]',
  
  // Image elements within pins
  PIN_IMAGE: 'img[src*="pinimg.com"]',
  PIN_IMAGE_SRCSET: 'img[srcset*="pinimg.com"]',
  
  // Grid container that holds all pins
  PIN_GRID: '[data-test-id="pinGrid"]',
  PIN_GRID_ALT: '[data-test-id="board-feed"]',
  
  // Masonry layout container
  MASONRY_CONTAINER: '[data-test-id="masonry-container"]',
  
  // Generic selectors as fallbacks
  FALLBACK_PIN_IMAGE: 'img[src*="pinimg"]',
  FALLBACK_GRID: 'div[style*="grid"]',
} as const;

/**
 * Represents extracted pin data
 */
export interface PinData {
  /** Unique pin ID extracted from URL */
  pinId: string;
  /** URL to pin detail page */
  pinUrl: string;
  /** Thumbnail/preview image URL (as found in DOM) */
  thumbnailUrl: string;
  /** High-resolution image URL (transformed) */
  highResUrl: string;
  /** All available image URLs at different resolutions */
  allResolutions: Record<string, string>;
  /** Alt text if available */
  altText?: string;
  /** Original filename if extractable from URL */
  originalFilename?: string;
  /** Whether this is a video pin */
  isVideo: boolean;
}

/**
 * Result of DOM analysis
 */
export interface DOMAnalysisResult {
  /** Whether Pinterest's pin grid was found */
  gridFound: boolean;
  /** Type of grid layout detected */
  gridType: 'masonry' | 'grid' | 'unknown';
  /** Number of pin containers found */
  pinContainerCount: number;
  /** Number of pin images found */
  pinImageCount: number;
  /** Sample selectors that matched */
  matchedSelectors: string[];
  /** Any detected issues */
  issues: string[];
}

/**
 * Check if a URL is a Pinterest image CDN URL
 */
export function isPinterestImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return PINTEREST_CDN_DOMAINS.some(domain => 
      parsed.hostname === domain || parsed.hostname.endsWith('.' + domain)
    );
  } catch {
    return false;
  }
}

/**
 * Extract the resolution tier from a Pinterest image URL
 */
export function getImageResolution(url: string): string | null {
  // Pinterest URLs look like: https://i.pinimg.com/736x/ab/cd/ef/abcdef123.jpg
  const match = url.match(/pinimg\.com\/(\d+x\d*|originals)\//);
  return match ? match[1] : null;
}

/**
 * Transform a Pinterest image URL to a different resolution
 */
export function transformImageResolution(url: string, targetResolution: string): string {
  // Replace the resolution part of the URL
  // From: https://i.pinimg.com/236x/ab/cd/ef/file.jpg
  // To:   https://i.pinimg.com/originals/ab/cd/ef/file.jpg
  return url.replace(
    /pinimg\.com\/(\d+x\d*|originals)\//,
    `pinimg.com/${targetResolution}/`
  );
}

/**
 * Get the highest resolution URL for a Pinterest image
 */
export function getHighResolutionUrl(url: string): string {
  if (!isPinterestImageUrl(url)) {
    return url;
  }
  
  // Try to get the original resolution first
  return transformImageResolution(url, IMAGE_RESOLUTIONS.ORIGINAL);
}

/**
 * Generate all resolution variants for a Pinterest image URL
 */
export function getAllResolutionUrls(url: string): Record<string, string> {
  if (!isPinterestImageUrl(url)) {
    return { original: url };
  }
  
  const urls: Record<string, string> = {};
  
  for (const [name, resolution] of Object.entries(IMAGE_RESOLUTIONS)) {
    urls[name.toLowerCase()] = transformImageResolution(url, resolution);
  }
  
  return urls;
}

/**
 * Extract pin ID from a Pinterest pin URL
 */
export function extractPinId(url: string): string | null {
  // URLs like /pin/123456789/ or https://pinterest.com/pin/123456789/
  const match = url.match(/\/pin\/(\d+)/);
  return match ? match[1] : null;
}

/**
 * Extract original filename from Pinterest image URL
 */
export function extractOriginalFilename(url: string): string | null {
  try {
    const parsed = new URL(url);
    const pathParts = parsed.pathname.split('/');
    const filename = pathParts[pathParts.length - 1];
    
    // Pinterest filenames look like: abcdef1234567890.jpg
    if (filename && /\.[a-z]+$/i.test(filename)) {
      return filename;
    }
    
    return null;
  } catch {
    return null;
  }
}

/**
 * Check if an image element is a video thumbnail
 */
export function isVideoPinImage(imgElement: HTMLImageElement): boolean {
  // Video pins often have specific attributes or parent elements
  const parent = imgElement.closest('[data-test-id="pin"]');
  if (parent) {
    // Check for video indicators
    const hasVideoIcon = parent.querySelector('[data-test-id="video-icon"]') !== null;
    const hasVideoIndicator = parent.querySelector('svg[aria-label*="video"]') !== null;
    return hasVideoIcon || hasVideoIndicator;
  }
  
  // Fallback: check URL for video thumbnail patterns
  return imgElement.src.includes('/videos/') || imgElement.src.includes('video-thumbnail');
}

/**
 * Find all pin containers in the DOM
 */
export function findPinContainers(): Element[] {
  // Try primary selectors first
  let containers = Array.from(document.querySelectorAll(PIN_SELECTORS.PIN_CONTAINER));
  
  if (containers.length === 0) {
    containers = Array.from(document.querySelectorAll(PIN_SELECTORS.PIN_CONTAINER_ALT));
  }
  
  // Fallback: find elements containing pin links
  if (containers.length === 0) {
    const pinLinks = document.querySelectorAll(PIN_SELECTORS.PIN_LINK);
    const containerSet = new Set<Element>();
    
    pinLinks.forEach(link => {
      // Get the nearest ancestor that looks like a pin container
      const container = link.closest('div[data-test-id]') || link.parentElement?.parentElement;
      if (container) {
        containerSet.add(container);
      }
    });
    
    containers = Array.from(containerSet);
  }
  
  return containers;
}

/**
 * Find all pin images in the DOM
 */
export function findPinImages(): HTMLImageElement[] {
  // Collect images from multiple selectors
  const imageSet = new Set<HTMLImageElement>();
  
  // Primary selector
  document.querySelectorAll<HTMLImageElement>(PIN_SELECTORS.PIN_IMAGE)
    .forEach(img => imageSet.add(img));
  
  // Srcset selector
  document.querySelectorAll<HTMLImageElement>(PIN_SELECTORS.PIN_IMAGE_SRCSET)
    .forEach(img => imageSet.add(img));
  
  // Fallback selector
  document.querySelectorAll<HTMLImageElement>(PIN_SELECTORS.FALLBACK_PIN_IMAGE)
    .forEach(img => imageSet.add(img));
  
  // Filter out non-pin images (avatars, icons, etc.)
  return Array.from(imageSet).filter(img => {
    const src = img.src || '';
    
    // Must be a pinimg URL
    if (!isPinterestImageUrl(src)) {
      return false;
    }
    
    // Filter out small images (likely avatars or icons)
    const resolution = getImageResolution(src);
    if (resolution === IMAGE_RESOLUTIONS.TINY) {
      return false;
    }
    
    // Filter by dimensions if available
    if (img.naturalWidth > 0 && img.naturalWidth < 100) {
      return false;
    }
    
    return true;
  });
}

/**
 * Find the pin grid container
 */
export function findPinGrid(): Element | null {
  // Try primary selectors
  let grid = document.querySelector(PIN_SELECTORS.PIN_GRID);
  
  if (!grid) {
    grid = document.querySelector(PIN_SELECTORS.PIN_GRID_ALT);
  }
  
  if (!grid) {
    grid = document.querySelector(PIN_SELECTORS.MASONRY_CONTAINER);
  }
  
  if (!grid) {
    grid = document.querySelector(PIN_SELECTORS.FALLBACK_GRID);
  }
  
  return grid;
}

/**
 * Extract pin data from an image element
 */
export function extractPinDataFromImage(img: HTMLImageElement): PinData | null {
  const src = img.src || img.srcset?.split(' ')[0] || '';
  
  if (!isPinterestImageUrl(src)) {
    return null;
  }
  
  // Find the parent pin link to get pin ID
  const pinLink = img.closest('a[href*="/pin/"]') || 
                  img.parentElement?.closest('a[href*="/pin/"]');
  
  let pinId = '';
  let pinUrl = '';
  
  if (pinLink) {
    const href = pinLink.getAttribute('href') || '';
    pinId = extractPinId(href) || '';
    pinUrl = href.startsWith('http') ? href : `https://pinterest.com${href}`;
  }
  
  // If no pin link found, generate ID from image URL
  if (!pinId) {
    pinId = extractOriginalFilename(src)?.replace(/\.[^.]+$/, '') || `img-${Date.now()}`;
  }
  
  return {
    pinId,
    pinUrl,
    thumbnailUrl: src,
    highResUrl: getHighResolutionUrl(src),
    allResolutions: getAllResolutionUrls(src),
    altText: img.alt || undefined,
    originalFilename: extractOriginalFilename(src) || undefined,
    isVideo: isVideoPinImage(img),
  };
}

/**
 * Extract all pins from the current page
 */
export function extractAllPins(): PinData[] {
  const images = findPinImages();
  const pins: PinData[] = [];
  const seenUrls = new Set<string>();
  
  for (const img of images) {
    const pinData = extractPinDataFromImage(img);
    
    if (pinData && !seenUrls.has(pinData.thumbnailUrl)) {
      seenUrls.add(pinData.thumbnailUrl);
      pins.push(pinData);
    }
  }
  
  return pins;
}

/**
 * Analyze the current page's DOM structure
 */
export function analyzeDOMStructure(): DOMAnalysisResult {
  const result: DOMAnalysisResult = {
    gridFound: false,
    gridType: 'unknown',
    pinContainerCount: 0,
    pinImageCount: 0,
    matchedSelectors: [],
    issues: [],
  };
  
  // Check for grid
  const grid = findPinGrid();
  result.gridFound = grid !== null;
  
  if (grid) {
    // Detect grid type
    const style = window.getComputedStyle(grid);
    if (style.display === 'grid') {
      result.gridType = 'grid';
    } else if (grid.getAttribute('data-test-id')?.includes('masonry')) {
      result.gridType = 'masonry';
    }
  }
  
  // Count containers
  const containers = findPinContainers();
  result.pinContainerCount = containers.length;
  
  // Count images
  const images = findPinImages();
  result.pinImageCount = images.length;
  
  // Record which selectors matched
  for (const [name, selector] of Object.entries(PIN_SELECTORS)) {
    if (document.querySelector(selector)) {
      result.matchedSelectors.push(name);
    }
  }
  
  // Detect issues
  if (!result.gridFound) {
    result.issues.push('Pin grid container not found - Pinterest may have updated their DOM structure');
  }
  
  if (result.pinImageCount === 0) {
    result.issues.push('No pin images found - page may still be loading or not a valid pins page');
  }
  
  if (result.pinContainerCount === 0 && result.pinImageCount > 0) {
    result.issues.push('Found images but no pin containers - using fallback extraction');
  }
  
  return result;
}

/**
 * Wait for pins to load in the DOM
 */
export function waitForPins(timeout = 10000): Promise<HTMLImageElement[]> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    const check = () => {
      const images = findPinImages();
      
      if (images.length > 0) {
        resolve(images);
        return;
      }
      
      if (Date.now() - startTime > timeout) {
        reject(new Error('Timeout waiting for pins to load'));
        return;
      }
      
      // Check again after a short delay
      setTimeout(check, 500);
    };
    
    check();
  });
}

/**
 * Observe the DOM for new pins being added (for infinite scroll)
 */
export function observePinAdditions(
  callback: (newPins: PinData[]) => void,
  options: { debounceMs?: number } = {}
): MutationObserver {
  const { debounceMs = 300 } = options;
  
  const seenUrls = new Set<string>();
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  
  // Initialize with existing pins
  const existingPins = extractAllPins();
  existingPins.forEach(pin => seenUrls.add(pin.thumbnailUrl));
  
  const observer = new MutationObserver(() => {
    // Debounce the callback
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    
    debounceTimer = setTimeout(() => {
      const allPins = extractAllPins();
      const newPins = allPins.filter(pin => !seenUrls.has(pin.thumbnailUrl));
      
      if (newPins.length > 0) {
        newPins.forEach(pin => seenUrls.add(pin.thumbnailUrl));
        callback(newPins);
      }
    }, debounceMs);
  });
  
  // Observe the entire document for changes
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
  
  return observer;
}
