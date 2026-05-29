import * as webllm from "@mlc-ai/web-llm";

let engine = null;

// Standard model for quality vs speed balance
export const DEFAULT_MODEL = "Llama-3.2-1B-Instruct-q4f16_1-MLC";

export async function initWebLLM(modelId, onProgress) {
  if (engine) return engine;
  
  engine = new webllm.MLCEngine();
  engine.setInitProgressCallback((report) => {
    // report.progress is 0 to 1
    onProgress?.(report.progress, report.text);
  });
  
  await engine.reload(modelId || DEFAULT_MODEL);
  return engine;
}

export async function streamWebLLMChat(messages, onToken) {
  if (!engine) throw new Error("WebLLM not initialized. Click 'Initialize AI' first.");
  
  const chunks = await engine.chat.completions.create({
    messages,
    stream: true,
  });
  
  let fullText = "";
  for await (const chunk of chunks) {
    const content = chunk.choices[0]?.delta?.content || "";
    fullText += content;
    onToken(fullText);
  }
  return fullText;
}

export function isWebLLMLoaded() {
  return engine !== null;
}
