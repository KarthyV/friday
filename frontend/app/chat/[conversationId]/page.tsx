'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import Sidebar from '@/components/sidebar/Sidebar';
import Header from '@/components/layout/Header';
import ChatWindow from '@/components/chat/ChatWindow';
import ChatInput from '@/components/chat/ChatInput';
import { useChat } from '@/hooks/useChat';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export default function ConversationPage() {
  const params = useParams<{ conversationId: string }>();
  const conversationId = params?.conversationId ?? '';

  const { loadConversation, sendMessage, messages } = useChat();
  const isLoading = useSelector((s: RootState) => s.chat.loading);
  const isInitialLoading = isLoading && messages.length === 0;

  useEffect(() => {
    if (conversationId) {
      loadConversation(conversationId);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const handleSend = (message: string) => {
    sendMessage(conversationId, message);
  };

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
          <ChatWindow
            messages={messages}
            isLoading={isLoading && messages.length > 0}
            isInitialLoading={isInitialLoading}
          />
          <ChatInput conversationId={conversationId} onSend={handleSend} />
        </div>
      </div>
    </ProtectedRoute>
  );
}
