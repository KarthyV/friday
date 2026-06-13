'use client';

import { useEffect, useRef } from 'react';
import { Message } from '@/types';
import MessageBubble from './MessageBubble';

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '16px' }} className="message-appear">
      <div
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '8px',
          backgroundColor: '#4f46e5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: '12px',
          fontWeight: 700,
          marginRight: '10px',
          flexShrink: 0,
        }}
      >
        F
      </div>
      <div
        style={{
          padding: '12px 16px',
          backgroundColor: '#262626',
          border: '1px solid #2e2e2e',
          borderRadius: '16px',
          borderTopLeftRadius: '4px',
        }}
      >
        <div style={{ display: 'flex', gap: '5px', alignItems: 'center', height: '16px' }}>
          <span className="typing-dot" style={{ width: '7px', height: '7px', backgroundColor: '#737373', borderRadius: '50%', display: 'inline-block' }} />
          <span className="typing-dot" style={{ width: '7px', height: '7px', backgroundColor: '#737373', borderRadius: '50%', display: 'inline-block' }} />
          <span className="typing-dot" style={{ width: '7px', height: '7px', backgroundColor: '#737373', borderRadius: '50%', display: 'inline-block' }} />
        </div>
      </div>
    </div>
  );
}

function MessageSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {[70, 50, 85, 60].map((w, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: i % 2 === 0 ? 'flex-start' : 'flex-end' }}>
          <div
            style={{
              width: `${w}%`,
              height: '48px',
              backgroundColor: '#262626',
              borderRadius: '16px',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          />
        </div>
      ))}
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  isInitialLoading: boolean;
}

export default function ChatWindow({ messages, isLoading, isInitialLoading }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (isInitialLoading) {
    return (
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 16px' }}>
        <MessageSkeleton />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          textAlign: 'center',
          padding: '24px',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            backgroundColor: 'rgba(79,70,229,0.15)',
            border: '1px solid rgba(79,70,229,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '22px',
          }}
        >
          ✦
        </div>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#e5e5e5', margin: 0 }}>
          How can Friday help you today?
        </h2>
        <p style={{ fontSize: '14px', color: '#737373', maxWidth: '340px', margin: 0, lineHeight: 1.6 }}>
          Ask anything, upload a document for analysis, or record a voice message.
        </p>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '24px 16px' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto' }}>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
