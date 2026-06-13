'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '@/types';

const INTENT_LABELS: Record<string, { label: string; bg: string; color: string; border: string }> = {
  document_query: { label: 'Document', bg: 'rgba(59,130,246,0.1)', color: '#93c5fd', border: 'rgba(59,130,246,0.3)' },
  general_chat:   { label: 'Chat',     bg: 'rgba(34,197,94,0.1)',  color: '#86efac', border: 'rgba(34,197,94,0.3)'  },
  memory_recall:  { label: 'Memory',   bg: 'rgba(168,85,247,0.1)', color: '#d8b4fe', border: 'rgba(168,85,247,0.3)' },
};

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const intentMeta = message.intent ? INTENT_LABELS[message.intent] : null;

  return (
    <div
      className="message-appear"
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        alignItems: 'flex-start',
        marginBottom: '20px',
        gap: '10px',
      }}
    >
      {/* Assistant avatar */}
      {!isUser && (
        <div
          style={{
            width: '30px',
            height: '30px',
            minWidth: '30px',
            borderRadius: '8px',
            backgroundColor: '#4f46e5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: '13px',
            fontWeight: 700,
            marginTop: '2px',
          }}
        >
          F
        </div>
      )}

      {/* Bubble column */}
      <div
        style={{
          maxWidth: '72%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: isUser ? 'flex-end' : 'flex-start',
          gap: '6px',
        }}
      >
        {/* Intent badge */}
        {intentMeta && (
          <span
            style={{
              fontSize: '11px',
              fontWeight: 500,
              padding: '2px 10px',
              borderRadius: '999px',
              backgroundColor: intentMeta.bg,
              color: intentMeta.color,
              border: `1px solid ${intentMeta.border}`,
              alignSelf: 'flex-start',
            }}
          >
            {intentMeta.label}
          </span>
        )}

        {/* Message bubble */}
        <div
          style={{
            padding: '12px 16px',
            borderRadius: isUser ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
            backgroundColor: isUser ? '#4f46e5' : '#262626',
            color: isUser ? '#ffffff' : '#e5e5e5',
            border: isUser ? 'none' : '1px solid #323232',
            fontSize: '14px',
            lineHeight: '1.65',
            wordBreak: 'break-word',
          }}
        >
          {isUser ? (
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{message.content}</p>
          ) : (
            <div className="prose-dark">{/* prose-dark is defined in globals.css */}
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Timestamp */}
        <span style={{ fontSize: '11px', color: '#525252', paddingLeft: '4px' }}>
          {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {/* User avatar */}
      {isUser && (
        <div
          style={{
            width: '30px',
            height: '30px',
            minWidth: '30px',
            borderRadius: '8px',
            backgroundColor: '#2a2a2a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#a3a3a3',
            fontSize: '12px',
            fontWeight: 700,
            marginTop: '2px',
          }}
        >
          U
        </div>
      )}
    </div>
  );
}
