# 🚀 Quick Start Guide

Get TurboETL running in 3 minutes!

## 1️⃣ Install (1 min)

```bash
git clone https://github.com/yourusername/turbo-etl.git
cd turbo-etl
npm install
```

## 2️⃣ Start (30 sec)

```bash
npm run dev
```

Browser opens at **http://localhost:5173** 🎉

## 3️⃣ Use

### First Time: Initialize AI
1. Click **"Initialize Local AI"** button
2. Wait 2-5 minutes (one-time download)
3. See "Local engine ready" ✓

### Then: Transform Data
1. **Drag & drop** a CSV, Excel, or JSON file
   - Or click to browse
2. **Ask the AI** or use **Manual Ops**
   - Example: "Remove null values"
3. **Preview** changes in real-time
4. **Export** as CSV, JSON, or Excel

---

## 📊 Try a Sample File

**sample.csv:**
```csv
name,email,status,salary
John Doe,john@example.com,active,50000
Jane Smith,,inactive,60000
Bob Johnson,bob@example.com,active,
```

**Try these transforms:**
- "Fill missing emails with 'no-email@company.com'"
- "Keep only active users"
- "Convert salary to number"
- "Capitalize names"

---

## 🎮 Key Shortcuts

| Action | Shortcut |
|--------|----------|
| Send AI message | Enter |
| Multiline in AI | Shift + Enter |
| Undo transform | Click "Undo" button |
| Download | Click "Export" button |

---

## ⚙️ Two AI Modes

### Mode 1: WebLLM (Built-in)
✅ Works offline  
✅ No setup  
❌ 2-5 min first-time init  
❌ Uses 1GB RAM  

### Mode 2: Ollama (External)
✅ Faster response  
✅ More capable models  
❌ Need to install Ollama  
❌ Need to run server  

**Using Ollama?**
```bash
# Install (macOS)
brew install ollama

# Run
ollama pull llama2
ollama serve

# TurboETL automatically connects
```

---

## 🔄 Workflow Example

```
1. Load: customer_data.csv (5,000 rows)
   ↓
2. Ask: "Remove rows where status is empty"
   ↓
3. AI applies: filterRows("status", "not-null")
   ↓
4. Preview: Now 4,800 rows
   ↓
5. Ask: "Fix phone numbers - remove spaces"
   ↓
6. AI applies: replaceValue("phone", " ", "")
   ↓
7. Ask: "Deduplicate by email"
   ↓
8. AI applies: deduplicateRows(["email"])
   ↓
9. Final: 4,650 unique, cleaned records
   ↓
10. Export: customers_cleaned.xlsx
```

---

## ❓ Common Questions

**Q: Is my data safe?**
A: ✅ Yes! Everything stays on your machine. No uploads.

**Q: Can I use offline?**
A: ✅ After WebLLM initializes once, yes. Completely offline.

**Q: What file sizes work?**
A: Up to 100MB (to prevent browser freeze).

**Q: Can I undo mistakes?**
A: ✅ Click "Undo" to revert any step. See full history in sidebar.

**Q: How do I use Ollama?**
A: Just install & run it. TurboETL auto-connects to localhost:11434.

**Q: Can I use it on mobile?**
A: ⚠️ Works but not optimized. Desktop recommended.

---

## 🛠️ Troubleshooting

### "WebLLM initialization stuck"
- Check internet (needs 250MB download)
- Clear browser cache
- Try incognito mode

### "Ollama connection failed"
- Run: `ollama serve`
- Check: Is port 11434 open?
- Restart browser

### "File won't upload"
- Must be CSV, JSON, or Excel
- Under 100MB
- Try UTF-8 encoding

### "Expression error in Add Column"
- Check syntax: `{col1} + {col2}`
- Use valid operators: `+ - * / % > < ==`
- Math functions: `Math.round()`, `Math.max()`, etc.

---

## 📚 Next Steps

1. **Read full README** - Detailed docs & reference
2. **Check Transforms** - All 40+ operations available
3. **Explore AI Panel** - Chat with local AI
4. **Try Manual Ops** - Direct control without AI

---

## 🚀 Ready?

```bash
npm run dev
```

See you in the browser! 🎉
