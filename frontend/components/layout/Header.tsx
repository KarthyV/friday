'use client';

import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { UI_TOGGLE_SIDEBAR } from '@/store/reducers/uiReducer';

export default function Header() {
  const dispatch = useDispatch<AppDispatch>();
  const sidebarOpen = useSelector((s: RootState) => s.ui.sidebarOpen);
  const activeConversation = useSelector((s: RootState) => s.chat.activeConversation);

  return (
    <header
      style={{
        height: '52px',
        minHeight: '52px',
        borderBottom: '1px solid #2a2a2a',
        backgroundColor: '#1a1a1a',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: '12px',
        flexShrink: 0,
      }}
    >
      {/* Sidebar toggle */}
      <button
        id="sidebar-toggle"
        type="button"
        onClick={() => dispatch({ type: UI_TOGGLE_SIDEBAR })}
        aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        style={{
          padding: '6px',
          border: 'none',
          borderRadius: '8px',
          backgroundColor: 'transparent',
          color: '#737373',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'color 0.2s, background-color 0.2s',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.color = '#e5e5e5';
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2a2a2a';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.color = '#737373';
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
        }}
      >
        {sidebarOpen ? (
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {/* Title */}
      <h1
        style={{
          fontSize: '14px',
          fontWeight: 500,
          color: '#a3a3a3',
          margin: 0,
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {activeConversation ? (activeConversation.title ?? 'Conversation') : 'Friday — AI Assistant'}
      </h1>
    </header>
  );
}
