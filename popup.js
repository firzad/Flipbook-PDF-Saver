/**
 * ============================================================================
 * Flipbook PDF Saver - Popup Script
 * ============================================================================
 *
 * This script handles the popup UI for the Flipbook PDF Saver extension.
 * It manages scanning flipbook pages, displaying previews, and generating PDFs.
 *
 * Features:
 * - Scan flipbook pages from FlipHTML5 and AnyFlip websites
 * - Display page previews in a grid layout
 * - Save scanned pages as PDF with customizable orientation
 * - Persist scanned images between popup sessions
 * - Adjustable scan speed for different network conditions
 *
 * @version 1.0.0
 * @license MIT
 * ============================================================================
 */

document.addEventListener("DOMContentLoaded", async function () {
  // ============================================================================
  // State Management
  // ============================================================================

  /** Array to store scanned flipbook image URLs/data */
  let flipbookImages = [];

  /** Reference to jsPDF library instance */
  let jsPDF = null;

  /** Set to track URLs already shown in preview (prevents duplicates) */
  const seenUrls = new Set();

  /** Set to track data URLs for deduplication */
  const seenDataUrls = new Set();

  /** Flag to track if scanning is currently in progress */
  let isScanning = false;

  /** URL of the currently scanned document */
  let currentDocumentUrl = null;

  // ============================================================================
  // DOM Element References
  // ============================================================================

  const elements = {
    scanBtn: document.getElementById("scan"),
    stopBtn: document.getElementById("stop"),
    saveBtn: document.getElementById("save"),
    clearBtn: document.getElementById("clear"),
    preview: document.getElementById("preview"),
    status: document.getElementById("status"),
    speedSlider: document.getElementById("scanSpeed"),
    speedValue: document.getElementById("speedValue"),
  };

  // ============================================================================
  // Speed Slider Handler
  // ============================================================================

  /**
   * Update the speed value display when slider changes
   */
  elements.speedSlider.addEventListener("input", (e) => {
    elements.speedValue.textContent = `${e.target.value}ms`;
  });

  // ============================================================================
  // jsPDF Library Loader
  // ============================================================================

  /**
   * Load the jsPDF library from the extension's resources
   * Falls back to window.jspdf if already loaded
   *
   * @returns {Promise<jsPDF|null>} The jsPDF constructor or null if failed
   */
  async function loadJsPDF() {
    try {
      // Check if already loaded globally
      if (typeof window.jspdf !== "undefined") {
        return window.jspdf.jsPDF;
      }

      // Load from extension resources
      const jsPDFModule = await import(
        chrome.runtime.getURL("lib/jspdf.umd.min.js")
      );

      // Handle different module export formats
      return jsPDFModule.jsPDF || jsPDFModule.default || window.jspdf?.jsPDF;
    } catch (error) {
      console.error("[Flipbook PDF Saver] Failed to load jsPDF:", error);
      return null;
    }
  }

  // Initialize jsPDF
  jsPDF = await loadJsPDF();

  if (!jsPDF) {
    console.error("[Flipbook PDF Saver] jsPDF library not loaded");
    elements.saveBtn.disabled = true;
    elements.saveBtn.title = "PDF library failed to load";
  }

  // ============================================================================
  // Image Storage & Persistence
  // ============================================================================

  /**
   * Load previously saved images from Chrome storage
   * Restores the preview grid from the last session
   */
  async function loadSavedImages() {
    try {
      const { savedImages, savedDocumentUrl } = await chrome.storage.local.get([
        "savedImages",
        "savedDocumentUrl",
      ]);

      if (!savedImages?.length) return;

      flipbookImages = savedImages;
      currentDocumentUrl = savedDocumentUrl || null;

      // Rebuild the preview grid
      const fragment = document.createDocumentFragment();

      for (const src of savedImages) {
        if (!src) continue;
        seenUrls.add(src);

        const img = createPreviewImage(src);
        fragment.appendChild(img);
      }

      elements.preview.appendChild(fragment);
      showStatus(`Loaded ${savedImages.length} saved pages`, 3000);
    } catch (error) {
      console.error("[Flipbook PDF Saver] Error loading saved images:", error);
    }
  }

  /**
   * Save current images to Chrome storage for persistence
   * Filters out undefined/null entries and maintains capture order
   */
  async function saveImagesToStorage() {
    try {
      // Filter out any undefined/null entries while maintaining order
      const imagesToSave = flipbookImages.filter(Boolean);

      console.log(
        `[Flipbook PDF Saver] Saving ${imagesToSave.length} images to storage`
      );

      await chrome.storage.local.set({
        savedImages: imagesToSave,
        savedDocumentUrl: currentDocumentUrl,
      });
    } catch (error) {
      console.error("[Flipbook PDF Saver] Error saving images:", error);
    }
  }

  // Load saved images on startup
  await loadSavedImages();

  // ============================================================================
  // Button State Management
  // ============================================================================

  /**
   * Update button states based on scanning status
   *
   * @param {boolean} scanning - Whether scanning is currently active
   */
  function updateButtonStates(scanning) {
    isScanning = scanning;
    elements.scanBtn.disabled = scanning;
    elements.stopBtn.disabled = !scanning;
  }

  /**
   * Update the save button state based on whether we have images
   */
  function updateSaveButtonState() {
    const hasImages = flipbookImages.filter(Boolean).length > 0;
    elements.saveBtn.disabled = !hasImages || !jsPDF;

    if (!hasImages) {
      elements.saveBtn.title = "No pages scanned yet";
    } else if (!jsPDF) {
      elements.saveBtn.title = "PDF library failed to load";
    } else {
      elements.saveBtn.title = "Save scanned pages as PDF";
    }
  }

  // Initialize button states (no scan in progress on startup)
  updateButtonStates(false);
  updateSaveButtonState();

  // Also update save button after images are loaded
  if (flipbookImages.filter(Boolean).length > 0) {
    updateSaveButtonState();
  }

  // ============================================================================
  // UI Helper Functions
  // ============================================================================

  /**
   * Display a status message to the user
   *
   * @param {string} message - The message to display
   * @param {number} [duration] - Optional auto-clear duration in ms
   */
  function showStatus(message, duration = null) {
    elements.status.textContent = message;

    if (duration) {
      setTimeout(() => {
        elements.status.textContent = "";
      }, duration);
    }
  }

  /**
   * Create a preview image element with consistent styling
   *
   * @param {string} src - Image source URL or data URL
   * @param {number} [index] - Optional index for ordering
   * @returns {HTMLImageElement} Configured image element
   */
  function createPreviewImage(src, index = null) {
    const img = document.createElement("img");
    img.src = src;
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = `Page ${index !== null ? index + 1 : "preview"}`;

    if (index !== null) {
      img.dataset.index = String(index);
    }

    return img;
  }

  /**
   * Clear all scanned images and reset the UI
   */
  function clearAll() {
    flipbookImages = [];
    seenUrls.clear();
    seenDataUrls.clear();
    elements.preview.innerHTML = "";
    elements.status.textContent = "";
    currentDocumentUrl = null;

    // Clear from storage
    chrome.storage.local.remove(["savedImages", "savedDocumentUrl"]);

    // Update save button state
    updateSaveButtonState();
  }

  /**
   * Reset UI state without clearing images
   * Used when starting a new scan
   */
  function resetUIState() {
    seenUrls.clear();
    seenDataUrls.clear();
    elements.status.textContent = "";
  }

  // ============================================================================
  // Image Processing Utilities
  // ============================================================================

  /**
   * Convert an image URL to a data URL for PDF embedding
   * Handles CORS by using multiple fallback strategies
   * Preserves image quality by using higher JPEG quality or PNG when appropriate
   *
   * @param {string} url - The image URL to convert
   * @returns {Promise<string>} Base64 data URL of the image
   */
  function toDataURL(url) {
    return new Promise((resolve, reject) => {
      // If already a data URL, return as-is
      if (url.startsWith("data:")) {
        resolve(url);
        return;
      }

      const img = new Image();
      img.crossOrigin = "Anonymous";

      img.onload = function () {
        const canvas = document.createElement("canvas");
        canvas.width = this.naturalWidth;
        canvas.height = this.naturalHeight;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(this, 0, 0);

        // Use higher quality JPEG (0.95) to preserve image quality
        // PNG would be lossless but creates much larger files
        resolve(canvas.toDataURL("image/jpeg", 0.95));
      };

      img.onerror = function () {
        // Fallback: Try fetching as blob
        fetch(url)
          .then((response) => response.blob())
          .then(
            (blob) =>
              new Promise((res) => {
                const reader = new FileReader();
                reader.onloadend = () => res(reader.result);
                reader.readAsDataURL(blob);
              })
          )
          .then(resolve)
          .catch(reject);
      };

      img.src = url;
    });
  }

  /**
   * Load an image and return the Image object
   *
   * @param {string} src - Image source URL
   * @returns {Promise<HTMLImageElement>} Loaded image element
   */
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  // ============================================================================
  // Loading Indicator
  // ============================================================================

  /**
   * Create a loading overlay for PDF generation progress
   *
   * @param {number} totalPages - Total number of pages to process
   * @returns {HTMLElement} The loading overlay element
   */
  function createLoadingIndicator(totalPages) {
    // Remove any existing loader
    const existing = document.getElementById("pdfLoadingDiv");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "pdfLoadingDiv";
    overlay.className = "loading-overlay";

    overlay.innerHTML = `
      <div class="loading-spinner"></div>
      <div style="text-align: center;">
        <div style="font-weight: 600; margin-bottom: 8px; font-size: 16px;">
          Creating PDF...
        </div>
        <div id="pdfProgressText" style="color: var(--text-secondary); margin-bottom: 16px;">
          Processing page 1 of ${totalPages}
        </div>
        <div style="width: 200px; height: 6px; background: var(--bg-tertiary); border-radius: 3px; overflow: hidden;">
          <div id="pdfProgressBar" style="
            height: 100%; 
            width: 0%; 
            background: linear-gradient(90deg, var(--primary), var(--success));
            border-radius: 3px;
            transition: width 0.3s ease;
          "></div>
        </div>
      </div>
    `;

    return overlay;
  }

  /**
   * Update the loading indicator progress
   *
   * @param {number} current - Current page number
   * @param {number} total - Total pages
   */
  function updateLoadingProgress(current, total) {
    const progressText = document.getElementById("pdfProgressText");
    const progressBar = document.getElementById("pdfProgressBar");

    if (progressText) {
      progressText.textContent = `Processing page ${current} of ${total}`;
    }

    if (progressBar) {
      progressBar.style.width = `${(current / total) * 100}%`;
    }
  }

  // ============================================================================
  // Scan Functionality
  // ============================================================================

  /**
   * Normalize a URL to a canonical form for comparison
   * Removes query parameters and fragments to identify the same document
   *
   * @param {string} url - The URL to normalize
   * @returns {string} Normalized URL
   */
  function normalizeDocumentUrl(url) {
    try {
      const urlObj = new URL(url);
      // Return origin + pathname (no query params or hash)
      return urlObj.origin + urlObj.pathname;
    } catch (error) {
      return url;
    }
  }

  /**
   * Check if scanning a new document and clear if needed
   *
   * @param {string} documentUrl - The URL of the document to scan
   * @returns {boolean} True if cleared, false otherwise
   */
  function checkAndClearIfNewDocument(documentUrl) {
    const normalizedUrl = normalizeDocumentUrl(documentUrl);

    // If we have a current document URL and it's different, clear the scanned images
    if (currentDocumentUrl && normalizedUrl !== currentDocumentUrl) {
      if (flipbookImages.length > 0) {
        clearAll();
        showStatus("New document detected - previous pages cleared", 3000);
        return true;
      }
    }

    // Update the current document URL
    currentDocumentUrl = normalizedUrl;
    return false;
  }

  /**
   * Start scanning the current flipbook tab
   *
   * @param {number} tabId - Chrome tab ID to scan
   * @param {number} scanSpeed - Delay between page scans in ms
   * @param {string} documentUrl - URL of the document being scanned
   */
  function startScan(tabId, scanSpeed, documentUrl) {
    // Check if this is a new document and clear if needed
    const wasCleared = checkAndClearIfNewDocument(documentUrl);

    // Always clear deduplication sets when starting a new scan
    // This allows re-scanning the same document
    if (!wasCleared) {
      seenUrls.clear();
      seenDataUrls.clear();
    }

    // Reset stop flag and save scan speed
    chrome.storage.local.set({
      stopScan: false,
      scanSpeed: scanSpeed,
    });

    // Reload the page to ensure clean state
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: () => {
        window.location.reload();
      },
    });

    // Wait for page reload, then start scanning
    setTimeout(() => {
      chrome.tabs.sendMessage(
        tabId,
        {
          action: "scanFlipbook",
          scanSpeed: scanSpeed,
        },
        (response) => {
          if (response?.images?.length) {
            // Only populate if preview is empty (avoids duplicates)
            if (elements.preview.children.length === 0) {
              flipbookImages = response.images;

              for (const src of flipbookImages) {
                const img = createPreviewImage(src);
                elements.preview.appendChild(img);
              }

              saveImagesToStorage();
            }
          }
        }
      );
    }, 3000);
  }

  // ============================================================================
  // Event Handlers
  // ============================================================================

  /**
   * Scan button click handler
   * Handles URL redirects for proper flipbook viewing
   */
  elements.scanBtn.addEventListener("click", () => {
    // Enable scanning state
    updateButtonStates(true);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      const scanSpeed = parseInt(elements.speedSlider.value);

      // Handle FlipHTML5 redirect to online version
      if (tab.url.startsWith("https://fliphtml5.com")) {
        const newUrl = tab.url.replace(
          "https://fliphtml5.com",
          "https://online.fliphtml5.com"
        );
        chrome.tabs.update(tab.id, { url: newUrl }, () => {
          setTimeout(() => startScan(tab.id, scanSpeed, newUrl), 4000);
        });
        return;
      }

      // Handle AnyFlip redirect to online version
      if (tab.url.startsWith("https://anyflip.com")) {
        const newUrl = tab.url.replace(
          "https://anyflip.com",
          "https://online.anyflip.com"
        );
        chrome.tabs.update(tab.id, { url: newUrl }, () => {
          setTimeout(() => startScan(tab.id, scanSpeed, newUrl), 4000);
        });
        return;
      }

      // Direct scan for already online versions
      startScan(tab.id, scanSpeed, tab.url);
    });
  });

  /**
   * Stop button click handler
   * Sets a flag in storage that the content script checks
   */
  elements.stopBtn.addEventListener("click", () => {
    chrome.storage.local.set({ stopScan: true });
    showStatus("Scan stopped", 2000);

    // Disable scanning state
    updateButtonStates(false);
  });

  /**
   * Clear button click handler
   * Confirms before clearing all scanned pages
   */
  elements.clearBtn.addEventListener("click", () => {
    if (flipbookImages.length === 0) {
      showStatus("No pages to clear", 2000);
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to clear all ${flipbookImages.length} scanned pages?`
    );

    if (confirmed) {
      clearAll();
      showStatus("All pages cleared", 2000);
    }
  });

  /**
   * Save button click handler
   * Generates and downloads the PDF document
   */
  elements.saveBtn.addEventListener("click", async () => {
    // Validate we have images to save
    if (!flipbookImages?.length) {
      alert('No images to save. Click "Scan Pages" first.');
      return;
    }

    // Ensure jsPDF is loaded
    if (!jsPDF) {
      jsPDF = await loadJsPDF();
      if (!jsPDF) {
        alert("PDF library not loaded. Please try again.");
        return;
      }
    }

    try {
      // Get selected orientation
      const orientation = document.querySelector(
        'input[name="orientation"]:checked'
      ).value;

      // Get valid images (filter out any undefined/null, maintain capture order)
      const validImages = flipbookImages.filter(Boolean);

      if (validImages.length === 0) {
        alert("No valid images to save. Please scan pages first.");
        return;
      }

      console.log(
        `[Flipbook PDF Saver] Creating PDF with ${validImages.length} pages`
      );

      // Create PDF document
      const pdf = new jsPDF({
        orientation: orientation,
        unit: "mm",
        format: "a4",
      });

      // Show loading indicator
      const loadingDiv = createLoadingIndicator(validImages.length);
      document.body.appendChild(loadingDiv);

      // Process each page
      for (let i = 0; i < validImages.length; i++) {
        try {
          // Update progress
          updateLoadingProgress(i + 1, validImages.length);

          // Convert image to data URL
          const imgData = await toDataURL(validImages[i]);

          // Get page and image dimensions
          const pageWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          const imgProps = pdf.getImageProperties(imgData);
          const imgRatio = imgProps.width / imgProps.height;

          // Calculate margins and available space
          const margin = 10; // mm
          const maxWidth = pageWidth - margin * 2;
          const maxHeight = pageHeight - margin * 2;

          // Calculate image dimensions to fit within margins
          let imgWidth, imgHeight;

          if (imgRatio > maxWidth / maxHeight) {
            // Image is wider - constrain by width
            imgWidth = maxWidth;
            imgHeight = imgWidth / imgRatio;
          } else {
            // Image is taller - constrain by height
            imgHeight = maxHeight;
            imgWidth = imgHeight * imgRatio;
          }

          // Center the image on the page
          const x = (pageWidth - imgWidth) / 2;
          const y = (pageHeight - imgHeight) / 2;

          // Add new page for all but first image
          if (i > 0) pdf.addPage();

          // Determine image format
          const format = /^data:image\/png/i.test(imgData) ? "PNG" : "JPEG";

          // Add image to PDF
          pdf.addImage(
            imgData,
            format,
            x,
            y,
            imgWidth,
            imgHeight,
            undefined,
            "FAST"
          );

          // Allow UI to update
          await new Promise((r) => requestAnimationFrame(r));
        } catch (error) {
          console.error(
            `[Flipbook PDF Saver] Error processing page ${i + 1}:`,
            error
          );
          // Continue with next page on error
        }
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().slice(0, 10);
      const filename = `flipbook-${timestamp}.pdf`;

      // Save the PDF
      pdf.save(filename);

      // Remove loading indicator
      loadingDiv.remove();
      showStatus("PDF saved successfully!", 3000);
    } catch (error) {
      console.error("[Flipbook PDF Saver] PDF creation failed:", error);
      alert(`Failed to create PDF: ${error.message}`);
      document.getElementById("pdfLoadingDiv")?.remove();
    }
  });

  // ============================================================================
  // Message Listener for Content Script Communication
  // ============================================================================

  /**
   * Listen for messages from the content script
   * Handles progressive image updates and status messages
   */
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    // Ensure status element exists
    if (!elements.status) {
      const statusDiv = document.createElement("div");
      statusDiv.id = "status";
      elements.preview.parentNode.insertBefore(statusDiv, elements.preview);
      elements.status = statusDiv;
    }

    // Handle scanning status updates
    if (
      request.action === "updateScanningStatus" ||
      request.action === "scanningStatus"
    ) {
      const message = request.page
        ? `Scanning page ${request.page}...`
        : request.text || "Scanning...";
      showStatus(message);
      return;
    }

    // Handle scan completion
    if (
      request.action === "removeScanningStatus" ||
      request.action === "scanComplete"
    ) {
      showStatus("Scan complete!", 3000);

      // Disable scanning state
      updateButtonStates(false);
      return;
    }

    // Handle individual page image
    if (request.action === "pageImage" && request.dataUrl) {
      // Deduplicate by source URL
      if (request.srcUrl && seenUrls.has(request.srcUrl)) {
        console.log(
          "[Flipbook PDF Saver] Skipping duplicate URL:",
          request.srcUrl
        );
        return;
      }
      if (request.srcUrl) seenUrls.add(request.srcUrl);

      // Fallback deduplication by data URL
      if (!request.srcUrl) {
        if (seenDataUrls.has(request.dataUrl)) {
          console.log("[Flipbook PDF Saver] Skipping duplicate data URL");
          return;
        }
        seenDataUrls.add(request.dataUrl);
      }

      // Use simple sequential ordering - just append to the array
      const imageIndex = flipbookImages.length;
      flipbookImages.push(request.dataUrl);

      console.log(`[Flipbook PDF Saver] Received page ${imageIndex + 1}`);

      // Add to preview grid (simple append - maintains capture order)
      const img = createPreviewImage(request.dataUrl, imageIndex);
      elements.preview.appendChild(img);

      // Persist to storage and update button state
      saveImagesToStorage();
      updateSaveButtonState();
      return;
    }

    // Handle batch of images (partial scan result)
    if (
      request.action === "partialScanResult" &&
      Array.isArray(request.images)
    ) {
      const fragment = document.createDocumentFragment();

      for (const src of request.images) {
        if (seenUrls.has(src)) continue;
        seenUrls.add(src);

        flipbookImages.push(src);
        const img = createPreviewImage(src);
        fragment.appendChild(img);
      }

      elements.preview.appendChild(fragment);
      saveImagesToStorage();
      return;
    }
  });
});
