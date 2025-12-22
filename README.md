# 📚 Flipbook PDF Saver

> **Transform online flipbooks into downloadable PDFs with one click!**

![Version](https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)
![Chrome](https://img.shields.io/badge/chrome-extension-orange?style=for-the-badge&logo=googlechrome&logoColor=white)
![Manifest](https://img.shields.io/badge/manifest-v3-purple?style=for-the-badge)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔍 **Smart Page Scanning** | Automatically navigates through flipbook pages and captures each one in high quality |
| 📄 **PDF Generation** | Converts all scanned pages into a single, beautifully formatted PDF document |
| ⚡ **Adjustable Speed** | Control scan speed to accommodate different network conditions and flipbook sizes |
| 🔄 **Progress Persistence** | Your scanned pages are saved - close and reopen the popup without losing progress |
| 📐 **Orientation Options** | Choose between portrait or landscape PDF orientation based on your content |
| 👁️ **Live Preview** | Watch pages appear in real-time as they're scanned with thumbnail previews |

---

## 🎨 Preview

```
┌─────────────────────────────────────┐
│     📚 Flipbook PDF Saver           │
│     ● Ready                         │
│─────────────────────────────────────│
│  [📄 Scan Pages]  [⏹ Stop Scan]     │
│─────────────────────────────────────│
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐        │
│  │ 1  │ │ 2  │ │ 3  │ │ 4  │ ...    │
│  └────┘ └────┘ └────┘ └────┘        │
│─────────────────────────────────────│
│  PDF Orientation: ○ Portrait ○ Land │
│  Scan Speed: Fast ━━━●━━━ Slow      │
│─────────────────────────────────────│
│  [💾 Save as PDF]     [🗑️ Clear]    │
└─────────────────────────────────────┘
```

---

## 🚀 Installation

### From Chrome Web Store

> 🔜 Coming soon!

### Manual Installation (Developer Mode)

1. **Download the Extension**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Flipbook-PDF-Saver.git
   ```

2. **Open Chrome Extensions**
   - Navigate to `chrome://extensions/`
   - Enable **Developer mode** (toggle in top-right)

3. **Load the Extension**
   - Click **"Load unpacked"**
   - Select the cloned folder
   - The extension icon will appear in your toolbar! 🎉

---

## 📖 Usage

### Quick Start

1. **Navigate** → Go to any supported flipbook website
2. **Scan** → Click the extension icon, then "Scan Pages"
3. **Wait** → Watch as pages are captured automatically
4. **Save** → Click "Save as PDF" to download!

### ⚙️ Settings

| Setting | Description |
|---------|-------------|
| **PDF Orientation** | Choose `Portrait` or `Landscape` for your output PDF |
| **Scan Speed** | Adjust delay between page captures (500ms - 3000ms) |

> 💡 **Tip:** Use slower scan speeds for larger flipbooks or slower internet connections to ensure all pages are captured properly.

---

## 🌐 Supported Platforms

| Platform | Status | URL Pattern |
|----------|--------|-------------|
| FlipHTML5 | ✅ Fully Supported | `fliphtml5.com/*`, `online.fliphtml5.com/*` |
| AnyFlip | ✅ Fully Supported | `anyflip.com/*`, `online.anyflip.com/*` |

---

## 🛠️ Tech Stack

- **Manifest Version:** V3 (Latest Chrome extension standard)
- **PDF Generation:** [jsPDF](https://github.com/parallax/jsPDF)
- **Languages:** JavaScript, HTML5, CSS3
- **Storage:** Chrome Storage API (for persistence)

---

## 📁 Project Structure

```
Flipbook-PDF-Saver/
├── 📄 manifest.json         # Extension configuration
├── 📄 popup.html            # Extension popup UI
├── 📄 popup.js              # Popup logic & PDF generation
├── 📄 content.js            # Page scanning script
├── 📁 lib/
│   └── 📄 jspdf.umd.min.js  # PDF library
├── 📁 icons/
│   ├── 🖼️ icon16.png
│   ├── 🖼️ icon48.png
│   └── 🖼️ icon128.png
└── 📄 README.md             # You are here!
```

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
- [ ] Add image quality settings
- [ ] Create Firefox/Edge versions
- [ ] Add batch download support

---

## 📜 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License - Feel free to use, modify, and distribute!
```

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

**Made with ❤️ for the open-source community**

[Report Bug](https://github.com/YOUR_USERNAME/Flipbook-PDF-Saver/issues) • [Request Feature](https://github.com/YOUR_USERNAME/Flipbook-PDF-Saver/issues)
