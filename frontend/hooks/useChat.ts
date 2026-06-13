'use client';

import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import {
  fetchConversationsAction,
  createConversationAction,
  loadConversationAction,
  sendMessageAction,
  deleteConversationAction,
} from '@/store/actions/chatActions';

export function useChat() {
  const dispatch = useDispatch<AppDispatch>();
  const chat = useSelector((state: RootState) => state.chat);
  const user = useSelector((state: RootState) => state.auth.user);

  const fetchConversations = () => dispatch(fetchConversationsAction());

  const createConversation = (): Promise<string | null> =>
    dispatch(createConversationAction());

  const loadConversation = (conversationId: string) =>
    dispatch(loadConversationAction(conversationId));

  const sendMessage = (conversationId: string, message: string) => {
    if (!user?.id) return;
    dispatch(sendMessageAction(conversationId, message, user.id));
  };

  const deleteConversation = (conversationId: string) =>
    dispatch(deleteConversationAction(conversationId));

  return {
    ...chat,
    fetchConversations,
    createConversation,
    loadConversation,
    sendMessage,
    deleteConversation,
  };
}
