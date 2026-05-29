import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, Settings, Zap, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { useETLStore } from '../../store/useETLStore';
import { initWebLLM, streamWebLLMChat, isWebLLMLoaded, DEFAULT_MODEL } from '../../ai/webllm';
import { parseAIResponse, buildSystemPrompt } from '../../ai/interpreter';
import { generateDataProfile } from '../../engine/parser';
import * as Transforms from '../../engine/transforms';

const STEP_ICONS = {
  renameColumn: '✏️', dropColumn: '🗑️', filterRows: '🔍',
  fillNulls: '🔧', castType: '🔄', deduplicateRows: '✨',
  sortRows: '↕️', trimStrings: '✂️', replaceValue: '🔀',
  addColumn: '➕', uppercaseColumn: '▲', lowercaseColumn: '▼',
};

export default function AIPanel() {
  const {
    aiMode, aiStatus, setAiStatus, aiProgress, aiLoadingText, setAiProgress,
    aiMessages, addAiMessage, updateLastAiMessage,
    currentData, applyStep, showToast,
  } = useETLStore();

  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleInit = async () => {
    if (aiStatus === 'loading' || aiStatus === 'ready') return;
    setAiStatus('loading');
    try {
      await initWebLLM(DEFAULT_MODEL, (progress, text) => {
        setAiProgress(progress, text);
      });
      setAiStatus('ready');
      showToast('✓ AI Model ready in browser', 'success');
    } catch (err) {
      setAiStatus('error');
      showToast(`Error initializing AI: ${err.message}`, 'error');
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, isThinking]);

  const applyOperations = useCallback((ops) => {
    if (!ops || ops.length === 0) return;
    for (const op of ops) {
      try {
        const fn = Transforms[op.operation];
        if (!fn) {
          showToast(`Operación desconocida: ${op.operation}`, 'error');
          continue;
        }
        const transform = (data) => fn(data, ...Object.values(op.params));
        applyStep({
          id: Date.now() + Math.random(),
          label: op.explanation || op.operation,
          icon: STEP_ICONS[op.operation] ?? '⚡',
          operation: op.operation,
          params: op.params,
          _transform: transform,
        });
        showToast(`✓ ${op.explanation || op.operation}`, 'success');
      } catch (err) {
        showToast(`Error: ${err.message}`, 'error');
      }
    }
  }, [applyStep, showToast]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isThinking) return;
    if (!currentData) {
      showToast('Load a data file first.', 'info');
      return;
    }

    setInput('');
    addAiMessage({ role: 'user', text });

    if (aiMode === 'webllm') {
      if (aiStatus !== 'ready') {
        showToast('Please initialize the AI model first.', 'info');
        handleInit();
        return;
      }

      // Create new abort controller for this request
      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      setIsThinking(true);
      addAiMessage({ role: 'assistant', text: '' });

      const systemPrompt = buildSystemPrompt(currentData.headers);
      const history = useETLStore.getState().aiMessages.slice(0, -1).map((m) => ({
        role: m.role,
        content: m.text,
      }));

      const messages = [
        { role: 'system', content: systemPrompt },
        ...history,
        { role: 'user', content: text },
      ];

      try {
        const fullText = await streamWebLLMChat(
          messages,
          (partial) => {
            // Check if request was aborted
            if (signal.aborted) return;
            const conversationalText = partial.replace(/```(?:json)?\s*[\s\S]*?(?:```|$)/g, '').replace(/(\[[\s\S]*\]|\{[\s\S]*\}(?:$)?)/, '').trim();
            updateLastAiMessage(conversationalText || (partial.includes('```') ? 'Generating operations...' : partial));
          }
        );

        // Check if aborted before processing response
        if (signal.aborted) return;

        const ops = parseAIResponse(fullText);
        
        if (ops && ops.length > 0) {
          const explanation = `Applied ${ops.length} operation(s)`;
          updateLastAiMessage(explanation);
          applyOperations(ops);
        } else {
          const responseText = fullText.replace(/```(?:json)?\s*[\s\S]*?(?:```|$)/g, '').trim();
          if (responseText) {
            updateLastAiMessage(responseText);
          }
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          updateLastAiMessage('❌ Request cancelled');
        } else {
          updateLastAiMessage(`❌ Error: ${err.message}`);
        }
      } finally {
        setIsThinking(false);
      }
    }
  }, [input, isThinking, currentData, aiMode, aiStatus, addAiMessage, updateLastAiMessage, applyOperations, showToast, handleInit]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="ai-panel">
      {/* Header */}
      <div className="ai-panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Browser AI</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className={`status-dot ${aiStatus === 'ready' ? 'online' : aiStatus === 'loading' ? 'loading' : 'offline'}`} />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {aiStatus === 'ready' ? 'Local engine ready' : aiStatus === 'loading' ? 'Initializing…' : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.25rem' }}>
          {aiStatus === 'ready' && (
             <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>Active</span>
          )}
        </div>
      </div>

      {/* Main Content Area: Welcome or Messages */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {aiMessages.length === 0 ? (
          <div className="ai-welcome" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '1.5rem', textAlign: 'center' }}>
            <div style={{ marginBottom: '1.25rem', opacity: 0.8 }}>
              <Sparkles size={48} color="var(--cyan)" style={{ margin: '0 auto' }} />
            </div>
            <h2 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>Local Data AI</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1.75rem', lineHeight: 1.5 }}>
              Use AI power to transform files without sending data to the cloud.
              <br/><span style={{ fontSize: '0.72rem', opacity: 0.6 }}>(Downloads ~250MB once)</span>
            </p>

            {aiStatus === 'idle' ? (
              <button
                className="btn btn-primary"
                style={{ padding: '0.8rem 1.25rem', fontSize: '0.9rem', alignSelf: 'center', minWidth: '180px' }}
                onClick={handleInit}
              >
                <Zap size={16} />
                Initialize Local AI
              </button>
            ) : (
              <div style={{ padding: '1rem', background: 'var(--bg-2)', borderRadius: '12px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  <span style={{ fontWeight: 600 }}>Loading Model...</span>
                  <span>{Math.round(aiProgress * 100)}%</span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-0)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${aiProgress * 100}%`, background: 'var(--cyan)', transition: 'width 0.2s ease' }} />
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {aiLoadingText || 'Setting up engine...'}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="ai-messages" ref={chatContainerRef} style={{ flex: 1, overflowY: 'auto' }}>
            {aiMessages.map((msg, i) => (
              <div key={i} className={`ai-message ${msg.role}`}>
                <div className="ai-bubble">
                  {msg.text}
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="ai-message assistant">
                <div className="ai-bubble thinking">
                  <span className="dot" />
                  <span className="dot" />
                  <span className="dot" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input row */}
      <div className="ai-input-row">
        <textarea
          className="ai-textarea"
          placeholder="Ask AI to clean your data..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={aiStatus !== 'ready' || isThinking}
        />
        <button
          className="btn btn-primary"
          style={{ padding: '0.55rem 0.75rem', flexShrink: 0 }}
          onClick={sendMessage}
          disabled={!input.trim() || aiStatus !== 'ready' || isThinking}
          title="Send (Enter)"
        >
          {isThinking ? <div className="spinner-sm" /> : <Send size={15} />}
        </button>
      </div>
    </div>
  );
}
