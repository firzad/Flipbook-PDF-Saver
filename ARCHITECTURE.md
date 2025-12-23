# Architecture & Standards

## Chrome Extension Best Practices

This extension follows the **recommended Chrome Extension V3 architecture**:

### ✅ Standard File Structure

```
├── manifest.json          # Manifest V3 configuration
├── popup.html             # UI structure only
├── popup.css              # Separate stylesheet (NOT embedded)
├── popup.js               # UI logic & PDF generation
├── content.js             # Injected page scanner
├── lib/                   # Third-party libraries
└── icons/                 # Multiple sizes (16, 64, 128px)
```

### ✅ Separation of Concerns

| File | Purpose | Best Practice |
|------|---------|---------------|
| `popup.html` | Structure only | ✅ No inline styles, minimal semantic HTML |
| `popup.css` | All styling | ✅ Separate file for maintainability |
| `popup.js` | UI controller | ✅ ES6 modules, async/await |
| `content.js` | Page interaction | ✅ Isolated scope, message passing |

### ✅ Manifest V3 Compliance

- Uses `action` instead of deprecated `browser_action`
- Uses `scripting` API instead of `tabs.executeScript`
- Proper `host_permissions` for cross-origin requests
- `web_accessible_resources` for external libraries

---

## Why Separate CSS File?

**Standard practice:** CSS should be in a separate `.css` file, NOT embedded in HTML.

**Benefits:**
- ✅ Better maintainability
- ✅ Easier debugging with DevTools
- ✅ Follows separation of concerns principle
- ✅ Allows caching by browser
- ✅ Professional code organization

**Anti-pattern (avoid):**
```html
<style>
  /* CSS here - NOT recommended */
</style>
```

**Correct approach:**
```html
<link rel="stylesheet" href="popup.css">
```

---

## Code Quality Standards

### JavaScript
- ✅ ES6+ syntax (async/await, arrow functions)
- ✅ JSDoc comments for functions
- ✅ Descriptive variable names
- ✅ Error handling with try/catch
- ✅ Console logging for debugging

### CSS
- ✅ CSS Variables for theming
- ✅ Mobile-first approach (although fixed width for extension)
- ✅ Organized by component sections
- ✅ Consistent naming convention (BEM-inspired)
- ✅ Smooth transitions and animations

### HTML
- ✅ Semantic HTML5 elements
- ✅ Accessibility attributes (aria-labels where needed)
- ✅ Clean, well-commented structure
- ✅ No inline styles or scripts

---

## Communication Flow

```
User Action (popup.html)
    ↓
Event Handler (popup.js)
    ↓
chrome.tabs.sendMessage()
    ↓
Message Listener (content.js)
    ↓
DOM Manipulation
    ↓
chrome.runtime.sendMessage()
    ↓
Update UI (popup.js)
```

---

## Storage Strategy

### Chrome Storage Local
- Persists scanned images between sessions
- Survives popup close/reopen
- Cleared only on explicit user action
- Max size: ~5MB (sufficient for data URLs)

### Why Not Session Storage?
- Session storage clears when popup closes
- We need persistence across popup sessions

### Why Not Sync Storage?
- Sync storage has strict size limits (100KB)
- Image data URLs are too large
- No need to sync across devices

---

## Performance Optimizations

1. **Lazy Loading Images:** `loading="lazy"` on thumbnails
2. **RequestAnimationFrame:** For smooth UI updates during PDF generation
3. **Deduplication:** Set-based tracking prevents duplicate pages
4. **Document Fragments:** Batch DOM updates for preview grid
5. **Debounced Updates:** Prevents excessive re-renders

---

## Security Considerations

1. **Content Security Policy:** Follows Chrome's CSP requirements
2. **Host Permissions:** Limited to specific flipbook domains
3. **CORS Handling:** Proper crossOrigin settings for images
4. **No Eval:** All code is static (no dynamic code execution)

---

## File Size Guidelines

| File Type | Current | Status |
|-----------|---------|--------|
| `popup.html` | ~2KB | ✅ Clean & minimal |
| `popup.css` | ~10KB | ✅ Well-organized |
| `popup.js` | ~20KB | ✅ Well-documented |
| `content.js` | ~10KB | ✅ Focused scope |
| Total (excl. lib) | ~42KB | ✅ Lightweight |

---

## Testing Checklist

- [ ] Test on FlipHTML5 platform
- [ ] Test on AnyFlip platform
- [ ] Test PDF orientation (portrait/landscape)
- [ ] Test scan speed slider
- [ ] Test stop button during scan
- [ ] Test clear button
- [ ] Test popup close/reopen (persistence)
- [ ] Test with large flipbooks (100+ pages)
- [ ] Test with slow network conditions
- [ ] Check for memory leaks

---

## Future Improvements

- [ ] Add TypeScript for type safety
- [ ] Implement unit tests
- [ ] Add Firefox/Edge compatibility
- [ ] Support more flipbook platforms
- [ ] Add image quality settings
- [ ] Implement page range selection
- [ ] Add batch download support

