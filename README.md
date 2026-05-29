# TurboETL 🚀

> **Extract, Transform, Load. Locally. Without sending your data to the cloud.**

TurboETL is a modern, privacy-first data transformation tool that runs entirely in your browser. Clean, transform, and export your data using AI-powered suggestions—all without leaving your machine.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19.2-blue)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.0-purple)](https://vitejs.dev)

---

## ✨ Key Features

### 🔒 **100% Privacy**
- All data processing happens locally in your browser
- No cloud uploads, no external servers, no tracking
- Your files never leave your machine

### 🤖 **AI-Powered Transformations**
- Two AI backends: **WebLLM** (built-in) and **Ollama** (local server)
- Natural language commands: "Remove nulls", "Fix formatting", "Deduplicate"
- Instant suggestions without API calls

### 📊 **Multi-Format Support**
- **CSV** / TSV files
- **Excel** workbooks (XLSX, XLS)
- **JSON** arrays and objects
- Auto-detection of format and encoding

### ⚡ **40+ Transformations**
- Column operations: rename, drop, reorder
- Data cleaning: fill nulls, trim, deduplicate
- Type casting: string, number, boolean, date
- Advanced: computed columns, filtering, sorting
- All with undo/redo support

### 📥 **Export Any Format**
- CSV (with RFC 4180 compliance)
- JSON (pretty-printed)
- Excel (.xlsx)
- Maintains data integrity

### 🛡️ **Security First**
- Code injection prevention (safe expression evaluation)
- Formula injection protection
- Memory leak prevention
- Error boundaries for stability
- 100MB file size limits to prevent freezes

---

## 📦 Installation

### Prerequisites
- **Node.js** 16+ and **npm** (or yarn)
- **Modern browser** (Chrome, Firefox, Safari, Edge)
- **Optional:** Ollama server if using Ollama backend

### Step 1: Clone & Install

```bash
git clone https://github.com/yourusername/turbo-etl.git
cd turbo-etl
npm install
```

### Step 2: Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### Step 3: Build for Production

```bash
npm run build
```

Output goes to `dist/` directory. Deploy anywhere: Vercel, Netlify, GitHub Pages, etc.

---

## 🎯 Quick Start

### 1. **Load Your Data**
- Drag & drop a CSV, Excel, or JSON file
- Or click to browse and select

### 2. **Ask the AI**
- Type natural language commands: 
  - "Remove rows where status is empty"
  - "Convert price to number"
  - "Capitalize all names"
- Or use the **Manual Operations** panel for direct control

### 3. **Preview & Refine**
- See changes in real-time
- Use **Undo** to revert steps
- Preview the data table

### 4. **Export**
- Click **Export** button
- Choose format: CSV, JSON, or Excel
- Download to your machine

---

## 🛠️ Detailed Usage

### AI Modes

#### **WebLLM (Default - Built-in)**
- Runs locally with no setup
- First load: ~250MB download (one-time)
- Model: Llama 3.2 1B (lightweight, optimized for browser)
- Click **Initialize Local AI** button to start

```
Pros:
✅ No external dependencies
✅ Works completely offline (after init)
✅ Instant responses

Cons:
⚠️ First initialization takes 2-5 minutes
⚠️ Uses ~1GB RAM during operation
```

#### **Ollama (External Server)**
- Use existing Ollama instance at `localhost:11434`
- Install from [ollama.com](https://ollama.com)
- Run: `ollama serve`

```bash
# Install Ollama (macOS)
brew install ollama

# Run with a model
ollama pull llama2
ollama serve

# Now use TurboETL with Ollama backend
```

### Manual Operations Panel

Available transforms:

| Operation | Description | Example |
|-----------|-------------|---------|
| **Rename Column** | Change column name | `email` → `user_email` |
| **Drop Column** | Remove a column | Delete unnecessary columns |
| **Filter Rows** | Keep rows matching condition | `status == "active"` |
| **Fill Nulls** | Replace missing values | Mean, median, mode, forward-fill |
| **Cast Type** | Convert data type | String → Number, Date |
| **Deduplicate** | Remove duplicates | By specific columns |
| **Sort** | Order rows | Ascending/descending |
| **Trim Strings** | Remove whitespace | Fix formatting |
| **Replace Value** | Search & replace | `USA` → `United States` |
| **Add Column** | Create computed column | `{price} * {qty}` |
| **Uppercase/Lowercase** | Change text case | Standardize names |

### Expression Syntax (Add Column)

Supported math expressions:
```javascript
// Simple arithmetic
{col1} + {col2}
{price} * 1.1  // Add 10% tax
{total} / {quantity}

// Comparisons
{age} > 18 ? "Adult" : "Minor"

// String operations
'Total: ' + {amount}

// Math functions
Math.round({price}, 2)
Math.max({col1}, {col2})
Math.min(...values)
```

---

## 🏗️ Project Structure

```
turbo-etl/
├── src/
│   ├── App.jsx                          # Main app component
│   ├── main.jsx                         # Entry point
│   ├── index.css                        # Global styles
│   ├── App.css                          # App styles
│   ├── ai/
│   │   ├── webllm.js                    # WebLLM integration
│   │   ├── ollama.js                    # Ollama integration (with timeouts)
│   │   └── interpreter.js               # AI response parsing
│   ├── engine/
│   │   ├── parser.js                    # File parsing (CSV, JSON, Excel)
│   │   ├── transforms.js                # 40+ data transformations
│   │   └── exporter.js                  # Export to CSV/JSON/Excel
│   ├── store/
│   │   └── useETLStore.js               # Zustand state management
│   └── components/
│       ├── Upload/
│       │   └── DropZone.jsx             # File upload & drag-drop
│       ├── DataGrid/
│       │   └── DataTable.jsx            # Data preview table
│       ├── AIPanel/
│       │   └── AIPanel.jsx              # AI chat interface
│       ├── Pipeline/
│       │   └── PipelineSidebar.jsx      # Transform history
│       ├── Export/
│       │   └── ExportModal.jsx          # Export dialog
│       ├── UI/
│       │   ├── ManualOps.jsx            # Manual transform UI
│       │   ├── ToastContainer.jsx       # Notifications
│       │   └── ErrorBoundary.jsx        # Error handling
├── public/                              # Static assets
├── vite.config.js                       # Vite configuration
├── eslint.config.js                     # ESLint rules
├── package.json                         # Dependencies
└── index.html                           # HTML template
```

---

## 🔐 Security & Privacy

### Data Protection
✅ **Zero data collection** - No analytics, no tracking  
✅ **Local processing** - All transforms happen in your browser  
✅ **HTTPS only** - Recommended for public deployments  
✅ **Expression validation** - Safe math evaluation (expr-eval)  
✅ **File size limits** - Max 100MB to prevent freezes  
✅ **CSV injection prevention** - Detects formula attacks  

### Code Isolation
```javascript
// ✅ Safe: Using expr-eval
const result = parser.parse("{price} * 1.1").evaluate({price: 100});

// ❌ Unsafe: Would be new Function() [FIXED]
```

---

## 📋 Supported File Formats

### Input
| Format | Extensions | Max Size | Notes |
|--------|-----------|----------|-------|
| CSV | `.csv` | 100MB | Auto-detect delimiter |
| TSV | `.tsv` | 100MB | Tab-separated |
| JSON | `.json` | 100MB | Array or single object |
| Excel | `.xlsx`, `.xls` | 100MB | First sheet only |

### Output
| Format | Size | Notes |
|--------|------|-------|
| CSV | Optimized | RFC 4180 compliant |
| JSON | Pretty-printed | 2-space indent |
| Excel | XLSX | Formula-safe |

---

## 🔧 Configuration

### Change AI Model (WebLLM)

Edit `src/ai/webllm.js`:
```javascript
export const DEFAULT_MODEL = "Llama-3.2-1B-Instruct-q4f16_1-MLC";

// Or switch to:
// "Mistral-7B-Instruct-v0.2-q4f32_1-MLC" (slower, more capable)
// "Phi-2-q4f32_1-MLC" (faster, smaller)
```

### Change File Size Limit

Edit `src/engine/parser.js`:
```javascript
const MAX_FILE_SIZE = 100 * 1024 * 1024; // Change to your limit (bytes)
```

### Change Ollama Server URL

Edit `src/ai/ollama.js`:
```javascript
const OLLAMA_BASE = 'http://localhost:11434'; // Change as needed
const STREAM_TIMEOUT = 120000; // 2 minutes
```

---

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Drag 'dist' folder to Netlify
```

### GitHub Pages
```bash
npm run build
# Push 'dist' to gh-pages branch
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

---

## 📊 Performance

| Metric | Value | Notes |
|--------|-------|-------|
| Initial Load | ~1.2s | Depends on network |
| WebLLM Init | 2-5 min | One-time, ~250MB download |
| File Parsing | <2s | Up to 100MB |
| Transform | <100ms | Per step, 100k rows |
| Export | <500ms | 100k rows to CSV |

---

## 🐛 Troubleshooting

### WebLLM takes too long to initialize
- **Normal**: First init is 2-5 minutes (250MB download)
- **Check**: Internet connection, disk space, browser cache
- **Solution**: Refresh page, clear cache, try in incognito mode

### Ollama connection refused
```
Error: Failed to fetch http://localhost:11434
```
- **Check**: Is Ollama running? (`ollama serve`)
- **Check**: Correct port? (default: 11434)
- **Check**: Firewall allowing localhost connections

### File won't parse
- **Check**: Supported format? (CSV, JSON, Excel)
- **Check**: File size < 100MB?
- **Check**: Valid encoding? (UTF-8 recommended)
- **Check**: No special characters breaking parser?

### Browser freezing with large files
- **Solution**: Use file < 100MB (configurable)
- **Solution**: Split large files into chunks
- **Solution**: Use Ollama mode for better performance

### Changes not appearing
- **Solution**: Click "Undo" button to see history
- **Solution**: Reload page if stuck
- **Solution**: Check Error Boundary message (red panel)

---

## 💡 Tips & Tricks

### Working with CSV Files
```
✅ Use UTF-8 encoding
✅ Include headers in first row
❌ Avoid special delimiters (use standard comma)
❌ Avoid formulas starting with = or +
```

### Optimal Column Names
```
✅ user_email, customer_name, sales_2024_q1
❌ user@email, customer-name, sales 2024 Q1
```

### Large Dataset Strategy
```
1. Filter/deduplicate first (reduces rows)
2. Then transform (faster on smaller sets)
3. Export in chunks if needed
```

### Expression Tips
```javascript
// Conditional logic
{status} == "active" ? {salary} : 0

// String concat
"Full: " + {first_name} + " " + {last_name}

// Math
({price} - {cost}) / {cost} * 100  // Profit %

// Rounding
Math.round({total} * 100) / 100  // 2 decimals
```

---

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Open Pull Request

---

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details

---

## 🙏 Acknowledgments

Built with:
- [React](https://react.dev) - UI framework
- [Vite](https://vitejs.dev) - Build tool
- [WebLLM](https://webllm.mlc.ai) - Local AI in browser
- [Ollama](https://ollama.ai) - Local AI server
- [PapaParse](https://www.papaparse.com/) - CSV parsing
- [XLSX](https://sheetjs.com/) - Excel handling
- [Zustand](https://github.com/pmndrs/zustand) - State management
- [Lucide React](https://lucide.dev/) - Icons

---

## 📞 Support

- **Questions?** Open an issue on GitHub
- **Bug report?** Include file sample and steps to reproduce
- **Feature request?** Describe use case and expected behavior

---

## 🌟 Roadmap

- [ ] Advanced SQL support
- [ ] Data profiling & statistics
- [ ] Scheduled transforms
- [ ] Collaborative workflows
- [ ] Mobile app
- [ ] More AI backends (Claude, GPT-4)
- [ ] Data visualization
- [ ] Batch processing

---

**Made with ❤️ for data professionals who value privacy**
