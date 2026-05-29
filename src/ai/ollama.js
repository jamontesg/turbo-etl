/**
 * Ollama adapter — calls the local Ollama server at localhost:11434
 */

const OLLAMA_BASE = 'http://localhost:11434';
const STREAM_TIMEOUT = 120000; // 2 minutes timeout

let currentModel = null;

export async function getOllamaModels() {
  try {
    const res = await fetch(`${OLLAMA_BASE}/api/tags`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.models ?? []).map((m) => m.name);
  } catch {
    return [];
  }
}

export async function isOllamaAvailable() {
  try {
    const res = await fetch(`${OLLAMA_BASE}/api/tags`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

export function setOllamaModel(modelName) {
  currentModel = modelName;
}

export function getOllamaModel() {
  return currentModel;
}

/**
 * Stream a chat completion from Ollama.
 * onToken is called with each token as it arrives.
 * signal allows external cancellation (e.g., on component unmount)
 */
export async function streamOllamaChat(messages, onToken, signal) {
  const model = currentModel ?? 'llama3.2';
  
  // Create abort controller with timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), STREAM_TIMEOUT);
  
  // Merge external signal with timeout signal
  const mergedSignal = signal ? 
    (() => {
      signal.addEventListener('abort', () => controller.abort());
      return controller.signal;
    })() : 
    controller.signal;
  
  try {
    const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: mergedSignal,
      body: JSON.stringify({
        model,
        messages,
        stream: true,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Ollama error: ${err}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
      try {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(Boolean);
        for (const line of lines) {
          try {
            const obj = JSON.parse(line);
            if (obj.message?.content) {
              fullText += obj.message.content;
              onToken(fullText);
            }
          } catch {}
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          throw new Error('Request cancelled');
        }
        throw err;
      }
    }
    return fullText;
  } finally {
    clearTimeout(timeoutId);
  }
}
