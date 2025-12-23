/**
 * ============================================================================
 * Flipbook PDF Saver - Content Script
 * ============================================================================
 *
 * This content script runs on flipbook pages and handles the actual scanning
 * of pages by navigating through the flipbook and capturing each page image.
 *
 * Supported platforms:
 * - FlipHTML5 (fliphtml5.com, online.fliphtml5.com)
 * - AnyFlip (anyflip.com, online.anyflip.com)
 *
 * @version 1.0.0
 * @license MIT
 * ============================================================================
 */

// ============================================================================
// State Management
// ============================================================================

/** Set to track URLs that have already been captured (prevents duplicates) */
const capturedUrls = new Set();

// ============================================================================
// Main Scanning Function
// ============================================================================

/**
 * Scan all pages of a flipbook by navigating through each page
 * and capturing the visible page images.
 *
 * The function:
 * 1. Navigates to each page using the hash navigation (#p=N)
 * 2. Waits for the page to render
 * 3. Captures visible page images
 * 4. Sends images progressively to the popup
 * 5. Stops when it detects the end of the flipbook
 *
 * @param {number} [scanSpeed=1000] - Delay between page scans in milliseconds
 * @returns {Promise<string[]>} Array of captured image URLs
 */
async function scanFlipbookPages(scanSpeed = 1000) {
  // Clear previous scan data for fresh start
  capturedUrls.clear();

  // Notify popup that scanning has started
  sendMessageSafe({ action: "scanningStatus", text: "Starting scan..." });

  /** Array to store all captured image URLs */
  const capturedImages = [];

  /** Current page number being scanned */
  let currentPage = 1;

  /** Maximum consecutive duplicate detections before stopping */
  const MAX_DUPLICATES = 3;

  /** Counter for consecutive duplicate page detections */
  let duplicateCount = 0;

  /** URLs from the previous page (for duplicate detection) */
  let previousPageUrls = [];

  // Get the base URL for resolving relative image paths
  const baseUrl = getFlipbookBaseUrl();

  // Main scanning loop
  while (duplicateCount < MAX_DUPLICATES) {
    // Check if user requested to stop the scan
    const shouldStop = await checkStopFlag();
    if (shouldStop) {
      console.log("[Flipbook PDF Saver] Scan stopped by user");
      break;
    }

    // Update popup with current page status
    sendMessageSafe({ action: "updateScanningStatus", page: currentPage });

    // Navigate to the current page
    window.location.hash = `#p=${currentPage}`;
    console.log(`[Flipbook PDF Saver] Navigating to page ${currentPage}...`);

    // Wait for page to render
    await delay(scanSpeed);

    // Find and capture visible page images
    const currentPageUrls = captureVisiblePages(baseUrl, capturedImages);

    // Check for end of flipbook (same images appearing)
    if (arraysEqual(currentPageUrls, previousPageUrls)) {
      duplicateCount++;
      console.log(
        `[Flipbook PDF Saver] Duplicate detected (${duplicateCount}/${MAX_DUPLICATES})`
      );
    } else {
      duplicateCount = 0;
    }

    previousPageUrls = currentPageUrls;
    currentPage++;
  }

  // Notify popup that scanning is complete
  console.log(
    `[Flipbook PDF Saver] Scan complete. Total pages: ${capturedImages.length}`
  );
  sendMessageSafe({ action: "scanComplete" });
  sendMessageSafe({ action: "removeScanningStatus" });

  return capturedImages;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get the base URL for the current flipbook
 * Used to resolve relative image paths to absolute URLs
 *
 * @returns {string} The base URL for the flipbook
 */
function getFlipbookBaseUrl() {
  const pathname = window.location.pathname;
  // Remove the last path segment (usually the HTML file or trailing slash)
  const basePath = pathname.replace(/\/[^\/]*$/, "/");
  return window.location.origin + basePath;
}

/**
 * Check if an element is actually visible on screen
 * This filters out pages that are in the DOM but not currently displayed
 *
 * @param {HTMLElement} element - The element to check
 * @returns {boolean} True if the element is visible
 */
function isElementVisible(element) {
  // Check if element has dimensions
  if (element.offsetWidth === 0 || element.offsetHeight === 0) {
    return false;
  }

  // Check computed visibility
  const style = window.getComputedStyle(element);
  if (
    style.display === "none" ||
    style.visibility === "hidden" ||
    style.opacity === "0"
  ) {
    return false;
  }

  // Check if element is in the viewport (at least partially)
  const rect = element.getBoundingClientRect();
  const viewportWidth =
    window.innerWidth || document.documentElement.clientWidth;
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight;

  // Element should be at least partially within the viewport
  const isInViewport =
    rect.right > 0 &&
    rect.bottom > 0 &&
    rect.left < viewportWidth &&
    rect.top < viewportHeight;

  return isInViewport;
}

/**
 * Capture all visible page images on the current view
 * Handles relative URLs and sends images to the popup
 * Only captures images that are actually visible on screen
 *
 * @param {string} baseUrl - Base URL for resolving relative paths
 * @param {string[]} capturedImages - Array to add captured images to
 * @returns {string[]} URLs of images found on this page view
 */
function captureVisiblePages(baseUrl, capturedImages) {
  // Find all page images in the flipbook viewer
  const pageImages = document.querySelectorAll("div.side-image img");
  const currentPageUrls = [];

  pageImages.forEach((img) => {
    // Skip images that are not actually visible on screen
    // This prevents capturing pages that are loaded but not displayed
    if (!isElementVisible(img)) {
      return;
    }

    // Get the image source and resolve to absolute URL
    let src = img.getAttribute("src") || "";
    src = resolveImageUrl(src, baseUrl);

    currentPageUrls.push(src);

    // Skip if already captured
    if (capturedUrls.has(src)) return;

    // Skip if already in our array (extra safety check)
    if (capturedImages.includes(src)) return;

    // Add to captured lists - use simple sequential order
    capturedImages.push(src);
    capturedUrls.add(src);

    // Send to popup for progressive display with sequential index
    sendMessageSafe({
      action: "pageImage",
      index: capturedImages.length - 1,
      dataUrl: src,
      srcUrl: src,
    });
  });

  return currentPageUrls;
}

/**
 * Resolve a potentially relative image URL to an absolute URL
 *
 * @param {string} src - The image source (may be relative or absolute)
 * @param {string} baseUrl - The base URL to resolve against
 * @returns {string} Absolute URL
 */
function resolveImageUrl(src, baseUrl) {
  // Handle relative paths starting with ./
  if (src.startsWith("./")) {
    return baseUrl + src.replace(/^\.\//, "");
  }

  // Handle absolute paths starting with /
  if (src.startsWith("/")) {
    return window.location.origin + src;
  }

  // Handle already absolute URLs
  if (/^https?:/i.test(src)) {
    return src;
  }

  // Default: treat as relative to base URL
  return baseUrl + src;
}

/**
 * Check the stop flag in Chrome storage
 *
 * @returns {Promise<boolean>} True if scan should stop
 */
function checkStopFlag() {
  return new Promise((resolve) => {
    chrome.storage.local.get("stopScan", (data) => {
      resolve(data.stopScan === true);
    });
  });
}

/**
 * Create a promise-based delay
 *
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise<void>}
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Compare two arrays for equality
 *
 * @param {any[]} a - First array
 * @param {any[]} b - Second array
 * @returns {boolean} True if arrays are equal
 */
function arraysEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Send a message to the runtime, safely handling errors
 * This prevents errors when the popup is closed
 *
 * @param {object} message - Message object to send
 */
function sendMessageSafe(message) {
  try {
    chrome.runtime.sendMessage(message);
  } catch (error) {
    // Popup may be closed - this is expected behavior
    console.debug(
      "[Flipbook PDF Saver] Could not send message:",
      error.message
    );
  }
}

// ============================================================================
// Message Handler
// ============================================================================

/**
 * Listen for messages from the popup script
 * Triggers the scan process when requested
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "scanFlipbook") {
    // Get scan speed from request or use default
    const scanSpeed = request.scanSpeed || 1000;

    // Start scanning and return results asynchronously
    scanFlipbookPages(scanSpeed).then((images) => {
      sendResponse({ images });
    });

    // Return true to indicate async response
    return true;
  }
});

// ============================================================================
// Initialization
// ============================================================================

console.log("[Flipbook PDF Saver] Content script loaded");
