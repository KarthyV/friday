'use client';

import { useState, useRef, KeyboardEvent } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import VoiceInput from './VoiceInput';
import FileUpload from './FileUpload';

interface ChatInputProps {
  conversationId: string;
  onSend: (message: string) => void;
}

export default function ChatInput({ conversationId, onSend }: ChatInputProps) {
  const [value, setValue] = useState('');
  const isLoading = useSelector((s: RootState) => s.chat.loading);
  const isRecording = useSelector((s: RootState) => s.ui.isRecording);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <div
      style={{
        borderTop: '1px solid #2a2a2a',
        backgroundColor: '#1a1a1a',
        padding: '12px 16px 16px',
        flexShrink: 0,
      }}
    >
      <div style={{ maxWidth: '760px', margin: '0 auto' }}>
        {/* Input box */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: '8px',
            backgroundColor: '#242424',
            border: '1px solid #333',
            borderRadius: '14px',
            padding: '8px 8px 8px 12px',
          }}
        >
          {/* File upload */}
          <div style={{ flexShrink: 0, paddingBottom: '2px' }}>
            <FileUpload conversationId={conversationId} />
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            id="chat-message-input"
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onInput={handleInput}
            placeholder="Message Friday… (Enter to send, Shift+Enter for new line)"
            disabled={isLoading || isRecording}
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#f0f0f0',
              fontSize: '14px',
              lineHeight: 1.6,
              resize: 'none',
              fontFamily: 'inherit',
              padding: '6px 0',
              maxHeight: '180px',
              minHeight: '36px',
              opacity: isLoading || isRecording ? 0.6 : 1,
            }}
          />

          {/* Voice input */}
          {/* <div style={{ flexShrink: 0, paddingBottom: '2px' }}>
            <VoiceInput conversationId={conversationId} />
          </div> */}

          {/* Send button */}
          <button
            id="chat-send-button"
            type="button"
            onClick={handleSend}
            disabled={!canSend}
            title="Send message"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: canSend ? '#4f46e5' : '#2a2a2a',
              color: canSend ? '#fff' : '#525252',
              cursor: canSend ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'background-color 0.2s',
            }}
          >
            {isLoading ? (
              <span
                style={{
                  width: '14px',
                  height: '14px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: '#fff',
                  borderRadius: '50%',
                  display: 'inline-block',
                  animation: 'spin 0.7s linear infinite',
                }}
              />
            ) : (
              <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
              </svg>
            )}
          </button>
        </div>

        {/* Footer hint */}
        <p style={{ textAlign: 'center', fontSize: '11px', color: '#404040', marginTop: '8px' }}>
          Friday can make mistakes. Consider checking important information.
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
