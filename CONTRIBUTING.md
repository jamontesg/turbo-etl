# Contributing to TurboETL

Thank you for your interest in contributing! This guide helps you get started.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Submitting Changes](#submitting-changes)
- [Coding Standards](#coding-standards)

---

## Code of Conduct

Be respectful and inclusive. We're building a privacy-first tool—let's keep it that way.

---

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- Git

### Fork & Clone
```bash
git clone https://github.com/yourusername/turbo-etl.git
cd turbo-etl
npm install
```

### Start Development
```bash
npm run dev
```

---

## Development Setup

### Available Scripts

```bash
# Start dev server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Format code
npm run format (if configured)
```

### Project Structure
```
src/
├── ai/              → AI backends (WebLLM, Ollama)
├── engine/          → Core ETL logic (parser, transforms, exporter)
├── store/           → Zustand state management
└── components/      → React UI components
```

---

## Making Changes

### 1. Create a Feature Branch
```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

### 2. Follow Coding Standards

#### JavaScript/React
- Use functional components with hooks
- Prefer `const` over `let`/`var`
- Use descriptive variable names
- Add comments for complex logic
- Keep components under 300 lines

Example:
```javascript
export function MyTransform(data, param) {
  // Process data
  const result = data.rows.map(row => ({
    ...row,
    newCol: row.value * 2,
  }));
  
  return {
    headers: data.headers,
    rows: result,
  };
}
```

#### CSS/Styling
- Use CSS custom properties (`var(--color-name)`)
- Follow mobile-first approach
- Maintain design consistency

#### File Naming
- Components: `PascalCase` (e.g., `DataTable.jsx`)
- Utils/helpers: `camelCase` (e.g., `parseFile.js`)
- Styles: Same as component name (e.g., `DataTable.css`)

### 3. Test Your Changes

```bash
# Manual testing
npm run dev
# Test your feature in browser

# Linting
npm run lint

# Build verification
npm run build
```

### 4. Commit with Clear Messages

```bash
# Good commit messages
git commit -m "Add expression validation to prevent injection"
git commit -m "Fix memory leak in AIPanel unmount"
git commit -m "Improve CSV export performance"

# Avoid vague messages
git commit -m "Fix stuff"
git commit -m "Update"
```

---

## Submitting Changes

### Before Push

1. **Update from main**
```bash
git fetch origin
git rebase origin/main
```

2. **Verify nothing broke**
```bash
npm run lint
npm run build
```

3. **Push your branch**
```bash
git push origin feature/your-feature-name
```

### Create Pull Request

1. Go to GitHub and create a PR from your branch to `main`
2. **Fill in the PR template:**
```markdown
## Description
Brief description of changes

## Related Issue
Fixes #123

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Performance improvement
- [ ] Documentation

## Testing
- [ ] Tested locally
- [ ] Tested with different file formats
- [ ] Tested with large files
- [ ] Error cases handled

## Screenshots (if UI change)
[Screenshots]

## Security Considerations
- [ ] No data sent to external servers
- [ ] No sensitive info in logs
- [ ] Proper error handling
```

3. **Address review feedback** and commit changes
4. **Squash commits** if requested: `git rebase -i main`

---

## Coding Standards

### Transforms (src/engine/transforms.js)

Must follow this pattern:
```javascript
/**
 * Description of what this transform does
 * @param {Object} data - { headers: string[], rows: object[] }
 * @param {string} col - Column name
 * @param {any} params - Additional params
 * @returns {Object} { headers, rows }
 */
export function myTransform(data, col, params) {
  if (!data.headers.includes(col)) {
    throw new Error(`Column "${col}" not found`);
  }
  
  return {
    headers: data.headers,
    rows: data.rows.map(row => ({ ...row, [col]: transformed })),
  };
}
```

### React Components

```javascript
import React, { useState, useCallback } from 'react';
import { useETLStore } from '../../store/useETLStore';

export default function MyComponent() {
  const [state, setState] = useState(initialValue);
  const { storeAction } = useETLStore();
  
  const handleClick = useCallback(() => {
    // Implementation
  }, [dependencies]);
  
  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

### Error Handling

```javascript
// ✅ Good
try {
  const data = await parseFile(file);
  showToast('File loaded', 'success');
} catch (err) {
  console.error('Parse error:', err);
  showToast(`Error: ${err.message}`, 'error');
}

// ❌ Bad
try {
  const data = await parseFile(file);
} catch (err) {
  // Silent failure - users won't know what went wrong
}
```

---

## Common Contributions

### Adding a New Transform

1. Add function to `src/engine/transforms.js`
2. Add icon to `STEP_ICONS` in `src/components/AIPanel/AIPanel.jsx`
3. Update AI system prompt in `src/ai/interpreter.js`
4. Add documentation to README.md

Example:
```javascript
// 1. Add transform
export function myNewTransform(data, col, value) {
  return {
    headers: data.headers,
    rows: data.rows.map(row => ({ ...row, [col]: transformValue(row[col], value) })),
  };
}

// 2. Add icon
const STEP_ICONS = {
  myNewTransform: '🆕',
};

// 3. Update prompt
export function buildSystemPrompt(headers) {
  return `...
- myNewTransform: { col: "name", value: "..." }
...`;
}
```

### Fixing a Bug

1. Create a test case (mental note or comment)
2. Identify root cause
3. Make minimal fix
4. Test thoroughly
5. Document the fix in commit message

### Performance Improvements

- Profile first: use browser DevTools
- Benchmark before/after
- Document improvement in PR

---

## Questions?

- **How do I...?** Check existing issues/discussions
- **Is this a good idea?** Open an issue first to discuss
- **Found a security issue?** Email privately (don't create public issue)

---

## Thank You!

Your contributions help make TurboETL better for everyone! ✨
