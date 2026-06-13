'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useAuth } from '@/hooks/useAuth';
import { useChat } from '@/hooks/useChat';
import ConversationList from './ConversationList';

export default function Sidebar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { conversations, fetchConversations, createConversation, deleteConversation } = useChat();
  const sidebarOpen = useSelector((s: RootState) => s.ui.sidebarOpen);

  useEffect(() => {
    fetchConversations();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNewChat = async () => {
    const id = await createConversation();
    if (id) router.push(`/chat/${id}`);
  };

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  if (!sidebarOpen) return null;

  return (
    <aside
      style={{
        width: '260px',
        minWidth: '260px',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#111111',
        borderRight: '1px solid #1e1e1e',
        overflow: 'hidden',
      }}
    >
      {/* Logo row */}
      <div
        style={{
          padding: '20px 16px 16px',
          borderBottom: '1px solid #1e1e1e',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '8px',
            backgroundColor: '#4f46e5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span style={{ color: '#fff', fontWeight: 700, fontSize: '13px' }}>F</span>
        </div>
        <span style={{ color: '#e5e5e5', fontWeight: 600, fontSize: '14px', letterSpacing: '0.02em' }}>Friday</span>
      </div>

      {/* New Chat button */}
      <div style={{ padding: '12px 12px 8px', flexShrink: 0 }}>
        <button
          id="new-chat-button"
          type="button"
          onClick={handleNewChat}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 14px',
            backgroundColor: '#4f46e5',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background-color 0.2s',
          }}
          onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.backgroundColor = '#4338ca')}
          onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.backgroundColor = '#4f46e5')}
        >
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New Chat
        </button>
      </div>

      {/* Section label */}
      <div style={{ padding: '8px 16px 4px', flexShrink: 0 }}>
        <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#525252', fontWeight: 600 }}>
          Recent
        </span>
      </div>

      {/* Conversation list — scrollable */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px 8px' }}>
        <ConversationList conversations={conversations} onDelete={deleteConversation} />
      </div>

      {/* User profile + logout */}
      <div
        style={{
          borderTop: '1px solid #1e1e1e',
          padding: '12px',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 10px',
            borderRadius: '10px',
            backgroundColor: 'transparent',
          }}
        >
          {/* Avatar */}
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: 'rgba(79,70,229,0.2)',
              border: '1px solid rgba(79,70,229,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span style={{ color: '#a5b4fc', fontSize: '12px', fontWeight: 700 }}>{initials}</span>
          </div>
          {/* Name + email */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: '13px', color: '#e5e5e5', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name ?? 'User'}
            </p>
            <p style={{ fontSize: '11px', color: '#525252', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.email}
            </p>
          </div>
          {/* Logout button */}
          <button
            id="logout-button"
            type="button"
            onClick={handleLogout}
            title="Sign out"
            style={{
              padding: '6px',
              border: 'none',
              borderRadius: '6px',
              backgroundColor: 'transparent',
              color: '#737373',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'color 0.2s, background-color 0.2s',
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
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
