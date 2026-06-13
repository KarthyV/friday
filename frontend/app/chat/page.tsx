'use client';

import ProtectedRoute from '@/components/layout/ProtectedRoute';
import Sidebar from '@/components/sidebar/Sidebar';
import Header from '@/components/layout/Header';
import ChatWindow from '@/components/chat/ChatWindow';

export default function ChatPage() {
  return (
    <ProtectedRoute>
      <div
        style={{
          display: 'flex',
          height: '100vh',
          width: '100%',
          overflow: 'hidden',
          backgroundColor: '#1a1a1a',
        }}
      >
        <Sidebar />
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <Header />
          <ChatWindow messages={[]} isLoading={false} isInitialLoading={false} />
        </div>
      </div>
    </ProtectedRoute>
  );
}
