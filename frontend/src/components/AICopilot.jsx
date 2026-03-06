/**
 * AICopilot Component - Task-Oriented AI Agent
 * Floating AI assistant with chat and task functionality
 */
import { useState, useEffect, useRef } from 'react';

const CHAT_STORAGE_KEY = 'pawpass-ai-chat';
const LEGACY_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/ai/chat';
const AGENT_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/agent/chat';

const quickPrompts = [
  { id: 1, text: '帮我创建任务清单' },
  { id: 2, text: '我下一步该做什么？' },
  { id: 3, text: '查看我的进度' },
  { id: 4, text: '设置出发日期' },
];

const legacyQuickPrompts = [
  { id: 1, text: '从加拿大带狗回国需要哪些证件？' },
  { id: 2, text: '加航托运有哪些限制/注意事项？' },
  { id: 3, text: '航空箱怎么选？我家狗xxkg' },
  { id: 4, text: '我下一步该做什么？' },
];

export function AICopilot({ isOpen, onToggle, onClose, initialQuestion, appContext }) {
  const [mode, setMode] = useState('agent'); // 'agent' or 'legacy'
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem(CHAT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastToolCalls, setLastToolCalls] = useState([]);
  const messagesEndRef = useRef(null);
  const initialSentRef = useRef(false);

  // Save messages to localStorage
  useEffect(() => {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Send initial question when drawer opens
  useEffect(() => {
    if (isOpen && initialQuestion && !initialSentRef.current) {
      initialSentRef.current = true;
      handleSend(initialQuestion);
    } else if (!isOpen) {
      initialSentRef.current = false;
    }
  }, [isOpen, initialQuestion]);

  const handleSend = async (messageText = input) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage = { role: 'user', content: messageText.trim() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);
    setLastToolCalls([]);

    try {
      const apiUrl = mode === 'agent' ? AGENT_API_URL : LEGACY_API_URL;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          appContext: appContext || {},
        }),
      });

      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();
      setMessages([...updatedMessages, { role: 'assistant', content: data.response }]);

      // Store tool calls if in agent mode
      if (mode === 'agent' && data.toolCalls) {
        setLastToolCalls(data.toolCalls);
      }
    } catch (error) {
      console.error('AI Error:', error);
      setMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: '抱歉，我现在无法连接到AI服务。请稍后再试。',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
    setLastToolCalls([]);
  };

  const handleQuickPrompt = (prompt) => {
    handleSend(prompt.text);
  };

  const handleActionClick = (action) => {
    switch (action.type) {
      case 'complete':
        handleSend(`我已完成：${action.title || '任务'}`);
        break;
      case 'createTask':
        handleSend(`创建任务：${action.title || ''}${action.description ? ` - ${action.description}` : ''}`);
        break;
      case 'ask':
        handleSend(action.prompt || action.title);
        break;
    }
  };

  const renderToolCalls = () => {
    if (lastToolCalls.length === 0) return null;

    return (
      <div className="ai-tool-calls">
        <div className="ai-tool-calls-header">
          <span>⚡ 执行的操作</span>
        </div>
        {lastToolCalls.map((toolCall, idx) => (
          <div key={idx} className="ai-tool-call">
            <span className="ai-tool-name">{toolCall.name}</span>
            <span className="ai-tool-status">✓</span>
          </div>
        ))}
      </div>
    );
  };

  const renderMessage = (msg, idx) => {
    const isToolCallMessage = msg.toolCalls && msg.toolCalls.length > 0;

    return (
      <div key={idx} className={`ai-message ${msg.role}`}>
        {msg.toolCalls && msg.toolCalls.length > 0 && (
          <div className="ai-message-tools">
            {msg.toolCalls.map((tool, tIdx) => (
              <div key={tIdx} className="ai-message-tool">
                <span className="ai-message-tool-icon">⚡</span>
                <span className="ai-message-tool-name">{tool.name}</span>
              </div>
            ))}
          </div>
        )}
        <div className="ai-message-content">{msg.content}</div>
      </div>
    );
  };

  const activePrompts = mode === 'agent' ? quickPrompts : legacyQuickPrompts;

  return (
    <>
      {/* Floating Button - only show when drawer is closed */}
      {!isOpen && (
        <button
          className={`ai-copilot-float ${mode}`}
          onClick={onToggle}
          aria-label="Open AI Assistant"
        >
          <span className="ai-icon">{mode === 'agent' ? '🤖' : '💬'}</span>
          <span className="ai-label">{mode === 'agent' ? 'AI 助手' : 'AI 问答'}</span>
        </button>
      )}

      {/* Drawer */}
      <div className={`ai-copilot-drawer ${isOpen ? 'open' : ''}`}>
        <div className="ai-copilot-content">
          {/* Header */}
          <div className="ai-copilot-header">
            <div>
              <h3>{mode === 'agent' ? 'PawPass AI Agent' : 'PawPass AI Copilot'}</h3>
              <p>{mode === 'agent' ? '智能任务助手（可执行操作）' : '带狗回国助手（加拿大优先）'}</p>
            </div>
            <button className="ai-close-btn" onClick={onClose}>
              ✕
            </button>
          </div>

          {/* Mode Toggle */}
          <div className="ai-mode-toggle">
            <button
              className={`ai-mode-btn ${mode === 'agent' ? 'active' : ''}`}
              onClick={() => setMode('agent')}
            >
              <span>🤖</span>
              <span>智能助手</span>
              <span className="ai-mode-badge">推荐</span>
            </button>
            <button
              className={`ai-mode-btn ${mode === 'legacy' ? 'active' : ''}`}
              onClick={() => setMode('legacy')}
            >
              <span>💬</span>
              <span>问答模式</span>
            </button>
          </div>

          {/* Clear Chat Button */}
          <button className="ai-clear-btn" onClick={handleClear}>
            清空对话
          </button>

          {/* Messages */}
          <div className="ai-copilot-messages">
            {messages.length === 0 && (
              <div className="ai-welcome">
                <div className="ai-welcome-icon">{mode === 'agent' ? '🤖' : '🐾'}</div>
                <h4>欢迎使用 {mode === 'agent' ? 'PawPass AI Agent' : 'PawPass AI'}</h4>
                <p>
                  {mode === 'agent'
                    ? '我是智能助手，可以帮您创建任务、追踪进度、执行操作。'
                    : '我可以帮您解答关于带宠物回国的任何问题'}
                </p>
                {mode === 'agent' && (
                  <div className="ai-welcome-capabilities">
                    <div className="ai-capability">
                      <span className="ai-capability-icon">✓</span>
                      <span>创建任务清单</span>
                    </div>
                    <div className="ai-capability">
                      <span className="ai-capability-icon">✓</span>
                      <span>追踪进度</span>
                    </div>
                    <div className="ai-capability">
                      <span className="ai-capability-icon">✓</span>
                      <span>执行操作</span>
                    </div>
                    <div className="ai-capability">
                      <span className="ai-capability-icon">✓</span>
                      <span>推荐行动</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {messages.map((msg, idx) => renderMessage(msg, idx))}

            {isLoading && (
              <div className="ai-message assistant">
                <div className="ai-message-content">
                  <div className="ai-loading">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Tool Calls Display */}
          {renderToolCalls()}

          {/* Quick Prompts */}
          {messages.length === 0 && (
            <div className="ai-quick-prompts">
              {activePrompts.map((prompt) => (
                <button
                  key={prompt.id}
                  className="ai-chip"
                  onClick={() => handleQuickPrompt(prompt)}
                >
                  {prompt.text}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="ai-copilot-input">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder={mode === 'agent' ? '告诉我您想做什么...' : '输入您的问题...'}
              disabled={isLoading}
            />
            <button
              className="ai-send-btn"
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 18L18 2L10 18ZM10 18L2 2L10 18Z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Overlay for mobile */}
        {isOpen && <div className="ai-copilot-overlay" onClick={onClose} />}
      </div>
    </>
  );
}
