import React, { useState, useEffect, useRef } from 'react';
import {
  AiOutlineClose,
  AiOutlineSend,
  AiOutlineSound,
  AiOutlineReload,
  AiOutlineInfoCircle,
  AiOutlineMessage,
} from 'react-icons/ai';
import { speakJapanese } from '../utils/audio';
import { aiService } from '../services/aiService';
import { AI_CONFIG } from '../config/aiConfig';
import './AiConversationDrawer.css';

/**
 * Feature 3: Conversational Practice Drawer [Placeholder / Beta]
 *
 * Interactive roleplay practice drawer powered by offline local SLM.
 * Users practice practical conversational scenarios (ordering food, asking directions, hotel check-in).
 *
 * Future modification notes:
 * - Speech-to-Text (STT) can be attached to the input.
 * - Premium gating can be tied to AI_CONFIG.features.conversationalDrawer.requiresPremium.
 * - Dynamic scenario generation can be added.
 */
export default function AiConversationDrawer({ isOpen, onClose }) {
  const [selectedScenarioId, setSelectedScenarioId] = useState('ramen-shop');
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [audioPlayingId, setAudioPlayingId] = useState(null);
  const messagesEndRef = useRef(null);
  const audioTimerRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = setTimeout(() => closeBtnRef.current?.focus(), 20);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(focusTimer);
    };
  }, [isOpen, onClose]);

  const currentScenario = AI_CONFIG.conversationScenarios.find((s) => s.id === selectedScenarioId) || AI_CONFIG.conversationScenarios[0];

  // Initialize conversation when scenario changes
  useEffect(() => {
    if (!currentScenario) return;
    setMessages([
      {
        id: 'init-1',
        role: 'assistant',
        speaker: currentScenario.partnerRole,
        content: currentScenario.partnerInitialMessage,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, [selectedScenarioId]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const handleSendMessage = async (customText = null) => {
    const textToSend = (customText || inputMessage).trim();
    if (!textToSend || isSending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      speaker: 'You (あなた)',
      content: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputMessage('');
    setIsSending(true);

    try {
      const response = await aiService.sendChatMessage({
        scenarioId: selectedScenarioId,
        history: newHistory,
        userMessage: textToSend,
      });

      const aiMsg = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        speaker: currentScenario.partnerRole,
        content: response.content,
        feedback: response.feedback,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsSending(false);
    }
  };

  const handlePlayAudio = (msgId, text) => {
    if (!text) return;
    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    setAudioPlayingId(msgId);
    speakJapanese(text.replace(/\(.*?\)/g, ''));
    audioTimerRef.current = setTimeout(() => setAudioPlayingId(null), 1800);
  };

  const handleResetConversation = () => {
    setMessages([
      {
        id: `init-${Date.now()}`,
        role: 'assistant',
        speaker: currentScenario.partnerRole,
        content: currentScenario.partnerInitialMessage,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <div className="ai-drawer-backdrop" onClick={onClose}>
      <aside
        className="ai-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-drawer-title"
      >
        {/* Drawer Header */}
        <div className="ai-drawer-header">
          <div className="ai-drawer-title-row">
            <div className="ai-drawer-icon-wrap">
              <AiOutlineMessage size={20} />
            </div>
            <div>
              <h3 id="ai-drawer-title">Conversational Practice</h3>
              <span className="drawer-subtitle">Offline AI Dialogue Partner</span>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            title="Close practice drawer"
            aria-label="Close conversational practice drawer"
          >
            <AiOutlineClose size={18} />
          </button>
        </div>

        {/* Feature 3 Architecture / Placeholder Notice */}
        <div className="drawer-dev-banner">
          <AiOutlineInfoCircle size={15} />
          <span>Offline Roleplay Tutor — Practice real scenarios locally with Web Speech and local AI.</span>
        </div>

        {/* Scenario Tabs */}
        <div className="drawer-scenario-tabs">
          {AI_CONFIG.conversationScenarios.map((sc) => (
            <button
              key={sc.id}
              type="button"
              className={`scenario-tab-btn ${selectedScenarioId === sc.id ? 'active' : ''}`}
              onClick={() => setSelectedScenarioId(sc.id)}
            >
              <span className="scenario-tab-name">{sc.title}</span>
              <span className="scenario-tab-badge">{sc.level}</span>
            </button>
          ))}
        </div>

        {/* Current Scenario Info */}
        <div className="scenario-banner-card">
          <div className="scenario-info-col">
            <span className="scenario-role-label">Your Partner:</span>
            <span className="scenario-role-value">{currentScenario.partnerRole}</span>
          </div>
          <button
            type="button"
            className="scenario-restart-btn"
            onClick={handleResetConversation}
            title="Restart conversation"
          >
            <AiOutlineReload size={14} />
            <span>Restart</span>
          </button>
        </div>

        {/* Chat Messages Feed */}
        <div className="drawer-chat-feed">
          {messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div key={m.id} className={`chat-bubble-row ${isUser ? 'user-side' : 'ai-side'}`}>
                <div className={`chat-bubble ${isUser ? 'user-bubble' : 'ai-bubble'}`}>
                  <div className="bubble-speaker-header">
                    <span className="speaker-name">{m.speaker}</span>
                    <span className="bubble-time">{m.time}</span>
                  </div>

                  <p className="bubble-content-text">{m.content}</p>

                  {m.feedback && (
                    <div className="bubble-coach-feedback">
                      <span className="feedback-badge">Coach Feedback:</span>
                      <p>{m.feedback}</p>
                    </div>
                  )}

                  {!isUser && (
                    <button
                      type="button"
                      className={`bubble-audio-btn ${audioPlayingId === m.id ? 'playing' : ''}`}
                      onClick={() => handlePlayAudio(m.id, m.content)}
                      title="Listen to Japanese pronunciation"
                    >
                      <AiOutlineSound size={15} />
                      <span>Listen</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {isSending && (
            <div className="chat-bubble-row ai-side">
              <div className="chat-bubble ai-bubble typing-indicator-bubble">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        {currentScenario.suggestions && currentScenario.suggestions.length > 0 && (
          <div className="quick-suggestions-tray">
            <span className="tray-label">Quick Suggestions:</span>
            <div className="suggestions-scroll">
              {currentScenario.suggestions.map((sug, sIdx) => (
                <button
                  key={sIdx}
                  type="button"
                  className="quick-suggestion-chip"
                  onClick={() => handleSendMessage(sug)}
                  disabled={isSending}
                >
                  {sug}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Input Footer */}
        <form
          className="drawer-input-footer"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
        >
          <input
            type="text"
            className="drawer-message-input"
            aria-label="Type your response in Japanese or Romaji"
            placeholder="Type your response in Japanese (or Romaji)..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isSending}
          />
          <button
            type="submit"
            className="drawer-send-btn"
            disabled={!inputMessage.trim() || isSending}
            title="Send message"
            aria-label="Send message"
          >
            <AiOutlineSend size={16} />
          </button>
        </form>
      </aside>
    </div>
  );
}
