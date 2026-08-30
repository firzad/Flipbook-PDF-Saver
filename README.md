

# 📚 Flipbook PDF Saver

> **Transform online flipbooks into downloadable PDFs with one click!**

![Version](https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)
![Chrome](https://img.shields.io/badge/chrome-extension-orange?style=for-the-badge&logo=googlechrome&logoColor=white)
![Manifest](https://img.shields.io/badge/manifest-v3-purple?style=for-the-badge)

---

## ✨ Features

| Feature                         | Description                                                                                     |
| ------------------------------- | ----------------------------------------------------------------------------------------------- |
| 🔍 **Smart Page Scanning**      | Automatically navigates through flipbook pages and captures only visible pages in high quality  |
| 📄 **PDF Generation**           | Converts all scanned pages into a single, beautifully formatted PDF document (95% JPEG quality) |
| ⚡ **Adjustable Delay**         | Control scan delay to accommodate different network conditions and flipbook sizes               |
| 🔄 **Progress Persistence**     | Your scanned pages are saved - close and reopen the popup without losing progress               |
| 📐 **Orientation Options**      | Choose between portrait or landscape PDF orientation based on your content                      |
| 👁️ **Live Preview**             | Watch pages appear in real-time as they're scanned with thumbnail previews                      |
| 🔄 **Auto-Clear on Scan**        | Automatically clears previous pages when starting a new scan for a fresh start                  |
| 🎛️ **Intelligent UI States**    | Buttons are disabled/enabled based on current state (scanning, idle, no images)                 |

---

## ⚠️ Important Notice

> **This extension is for experimental and educational purposes only.**
>
> - Only use this tool on flipbooks you have permission to download
> - Respect copyright and intellectual property rights
> - Check the terms of service of the flipbook platform before use
> - The developers are not responsible for any misuse of this tool
>
> **Use responsibly and ethically.**

---

## 🎨 Preview

![Flipbook PDF Saver Extension Interface](screenshots/Flipbook%20PDF%20Saver.png)

_Modern, intuitive interface with live preview and customizable settings_

---

## 🚀 Installation

### From Chrome Web Store

> 🔜 Coming soon!

### Manual Installation (Developer Mode)

1. **Download the Extension**

   ```bash
   git clone https://github.com/firzad/Flipbook-PDF-Saver.git
   ```

2. **Open Chrome Extensions**

   - Navigate to `chrome://extensions/`
   - Enable **Developer mode** (toggle in top-right)

3. **Load the Extension**
   - Click **"Load unpacked"**
   - Select the cloned repository root (the folder containing `manifest.json`)
   - The extension icon will appear in your toolbar! 🎉

---

## 📖 Usage

### Quick Start

1. **Navigate** → Go to any supported flipbook website
2. **Scan** → Click the extension icon, then "Scan Pages"
3. **Wait** → Watch as pages are captured automatically
4. **Save** → Click "Save as PDF" to download!

> 📝 **Note:** Starting a new scan will automatically clear any previously scanned pages for a fresh start.

### ⚙️ Settings

| Setting             | Description                                          |
| ------------------- | ---------------------------------------------------- |
| **PDF Orientation** | Choose `Portrait` or `Landscape` for your output PDF |
| **Scan Delay**      | Adjust delay between page captures (500ms - 3000ms)  |

> 💡 **Tip:** Use slower scan delays for larger flipbooks or slower internet connections to ensure all pages are captured properly.

---

## 🌐 Supported Platforms

| Platform  | Status             | URL Pattern                                 |
| --------- | ------------------ | ------------------------------------------- |
| FlipHTML5 | ✅ Fully Supported | `fliphtml5.com/*`, `online.fliphtml5.com/*` |
| AnyFlip   | ✅ Fully Supported | `anyflip.com/*`, `online.anyflip.com/*`     |

---

## 🔧 How It Works

### Technical Overview

The extension uses a content script injection strategy to interact with flipbook pages:

**1. Page Detection**

- Monitors URLs for supported flipbook platforms (FlipHTML5, AnyFlip)
- Redirects to online versions for proper DOM access

**2. Content Script Injection**

```javascript
chrome.scripting.executeScript({ target: { tabId }, files: ["content.js"] });
```

**3. Automated Page Navigation**

- Content script simulates "next page" clicks
- Waits for page load/animation completion
- Extracts high-resolution images from canvas/img elements

**4. Visibility-Based Image Capture**

- Only captures images that are actually visible on screen
- Filters out preloaded/hidden pages using viewport detection
- Uses Set-based deduplication to prevent duplicate pages
- Sends images to popup via `chrome.runtime.sendMessage()`

**5. PDF Generation**

- Uses jsPDF library to create PDF document
- High-quality JPEG compression (95%) for crisp output
- Auto-fits images to A4 pages with proper aspect ratios
- Applies margins and centering for professional output

**6. Smart State Management**

- Disables "Scan Pages" button during active scanning
- Disables "Stop Scan" button when idle
- Disables "Save as PDF" button when no images scanned
- Automatically clears previous images when starting a new scan

**7. Persistence**

- Stores scanned images in `chrome.storage.local`
- Tracks current document URL to detect document changes
- Survives popup close/reopen events
- Cleared on explicit user action or document change

### Architecture

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│  popup.html │ ◄─────► │  popup.js    │ ◄─────► │ content.js  │
│   (UI)      │         │ (Controller) │         │  (Scanner)  │
└─────────────┘         └──────────────┘         └─────────────┘
                               │                        │
                               ▼                        ▼
                        ┌──────────────┐         ┌─────────────┐
                        │ chrome.      │         │  Flipbook   │
                        │ storage.     │         │  Website    │
                        │ local        │         │   (DOM)     │
                        └──────────────┘         └─────────────┘
```

---

## 🛠️ Tech Stack

- **Manifest Version:** V3 (Latest Chrome extension standard)
- **PDF Generation:** [jsPDF](https://github.com/parallax/jsPDF)
- **Languages:** JavaScript, HTML5, CSS3
- **Storage:** Chrome Storage API (for persistence)
- **Architecture:** Content Script + Popup UI pattern

---

## 📁 Project Structure

```
Flipbook-PDF-Saver/
├── 📄 manifest.json         # Extension configuration (Manifest V3)
├── 📄 popup.html            # Extension popup UI structure
├── 📄 popup.css             # Popup styling (separate for maintainability)
├── 📄 popup.js              # Popup logic & PDF generation
├── 📄 content.js            # Page scanning & image extraction script
├── 📁 lib/
│   └── 📄 jspdf.umd.min.js  # PDF library (v2.5.2)
├── 📁 icons/
│   ├── 🖼️ icon16.png        # Toolbar icon (16x16)
│   ├── 🖼️ icon64.png        # Extension icon (64x64)
│   └── 🖼️ icon128.png       # Chrome Web Store icon (128x128)
├── 📁 screenshots/
│   └── 🖼️ Flipbook PDF Saver.png  # Extension interface preview
├── 📄 LICENSE               # MIT License
├── 📄 ARCHITECTURE.md       # Technical documentation
└── 📄 README.md             # You are here!
```

### File Organization Standards

✅ **Follows Chrome Extension Best Practices:**

- Separate CSS file (not embedded in HTML)
- Modular JavaScript (popup.js separate from content.js)
- Third-party libraries in `/lib` directory
- Multiple icon sizes for different contexts
- Manifest V3 (latest standard)

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### 💡 Ideas for Contribution

- [ ] Add support for more flipbook platforms
- [ ] Implement page range selection
- [ ] Add configurable image quality settings
- [ ] Create Firefox/Edge versions
- [ ] Add batch download support
- [ ] Add keyboard shortcuts for scanning

---

## 📜 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License - Feel free to use, modify, and distribute!
```

### Disclaimer

This software is provided "as is" for experimental and educational purposes. Users are solely responsible for ensuring their use complies with applicable laws, copyright regulations, and terms of service of any platforms they interact with.

---

## 🙏 Credits

- **PDF Icons:** [Pdf icons created by Freepik - Flaticon](https://www.flaticon.com/free-icons/pdf)

---

## ⭐ Show Your Support

If this project helped you, please consider:

- ⭐ **Starring** this repository
- 🐛 **Reporting** bugs or issues
- 💬 **Sharing** with others who might find it useful
- ☕ **Contributing** to the codebase

---

**Made with ❤️ and 🤖 for the open-source community**

[Report Bug](https://github.com/firzad/Flipbook-PDF-Saver/issues) • [Request Feature](https://github.com/firzad/Flipbook-PDF-Saver/issues)
