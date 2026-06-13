'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Conversation } from '@/types';

function getTitle(conv: Conversation): string {
  if (conv.title && conv.title !== 'New Conversation') {
    return conv.title.length > 28 ? conv.title.slice(0, 28) + '…' : conv.title;
  }
  return 'New Chat';
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return d.toLocaleDateString([], { weekday: 'short' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onDelete: (id: string) => void;
}

export default function ConversationItem({ conversation, isActive, onDelete }: ConversationItemProps) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);

  const handleClick = () => router.push(`/chat/${conversation.id}`);
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(conversation.id);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 10px',
        borderRadius: '8px',
        cursor: 'pointer',
        backgroundColor: isActive ? '#2a2a2a' : hovered ? '#1a1a1a' : 'transparent',
        color: isActive ? '#f0f0f0' : '#a3a3a3',
        transition: 'background-color 0.15s, color 0.15s',
        userSelect: 'none',
        marginBottom: '2px',
      }}
    >
      {/* Icon */}
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ flexShrink: 0, opacity: 0.6 }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: '13px', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {getTitle(conversation)}
        </p>
        <p style={{ fontSize: '11px', color: '#525252', margin: '2px 0 0' }}>
          {formatDate(conversation.last_active)}
        </p>
      </div>

      {/* Delete button — visible on hover */}
      {hovered && (
        <button
          id={`delete-conv-${conversation.id}`}
          type="button"
          onClick={handleDelete}
          title="Delete"
          style={{
            padding: '3px',
            border: 'none',
            borderRadius: '4px',
            backgroundColor: 'transparent',
            color: '#737373',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = '#f87171';
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'rgba(239,68,68,0.1)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = '#737373';
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
          }}
        >
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
    </div>
  );
}
