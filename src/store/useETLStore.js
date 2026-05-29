import { create } from 'zustand';

export const useETLStore = create((set, get) => ({
  // ─── Dataset ─────────────────────────────────────────────
  fileName: null,
  originalData: null,   // { headers: [], rows: [] }
  currentData: null,    // same shape, after transforms

  // ─── Pipeline ─────────────────────────────────────────────
  steps: [],            // [{ id, label, icon, operation, params, _transform }]

  // ─── AI ───────────────────────────────────────────────────
  aiMode: 'webllm',     // 'webllm' | 'ollama'
  aiStatus: 'idle',     // 'idle' | 'loading' | 'ready' | 'error'
  aiProgress: 0,        // 0 to 1
  aiLoadingText: '',
  aiMessages: [],

  // ─── UI ───────────────────────────────────────────────────
  theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  toasts: [],

  // ─── Actions ──────────────────────────────────────────────
  loadData(fileName, data) {
    set({
      fileName,
      originalData: data,
      currentData: data,
      steps: [],
      aiMessages: [],
    });
  },

  applyStep(step) {
    const { currentData, steps } = get();
    const newData = step._transform(currentData);
    set({
      currentData: newData,
      steps: [...steps, { ...step }], // Keep _transform for undo/redo
    });
  },

  undoStep() {
    const { originalData, steps } = get();
    if (steps.length === 0) return;
    const newSteps = steps.slice(0, -1);
    // Re-run all remaining transforms from original
    let data = originalData;
    for (const s of newSteps) {
      if (s._transform && typeof s._transform === 'function') {
        data = s._transform(data);
      }
    }
    set({ steps: newSteps, currentData: data });
  },

  resetSteps() {
    set({ steps: [], currentData: get().originalData });
  },

  // ─── Options ──────────────────────────────────────────────
  toggleTheme() {
    set((s) => {
      const newTheme = s.theme === 'dark' ? 'light' : 'dark';
      return { theme: newTheme };
    });
  },

  setAiMode(mode) { set({ aiMode: mode }); },
  setAiStatus(status) { set({ aiStatus: status }); },
  setAiProgress(progress, text = '') { set({ aiProgress: progress, aiLoadingText: text }); },

  addAiMessage(msg) {
    set((s) => ({ aiMessages: [...s.aiMessages, msg] }));
  },

  updateLastAiMessage(text) {
    set((s) => {
      const msgs = [...s.aiMessages];
      if (msgs.length > 0) msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], text };
      return { aiMessages: msgs };
    });
  },

  showToast(message, type = 'info', duration = 3500) {
    const id = Date.now();
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, duration);
  },

  clearData() {
    set({
      fileName: null,
      originalData: null,
      currentData: null,
      steps: [],
      aiMessages: [],
    });
  },
}));
