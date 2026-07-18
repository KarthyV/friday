import axiosInstance from '@/lib/axios';
import {
  Conversation,
  Message,
  ChatResponse,
  ConversationDetailResponse,
  ConversationsResponse,
} from '@/types';
import { AppThunk } from '@/store';
import {
  CHAT_SET_CONVERSATIONS,
  CHAT_ADD_CONVERSATION,
  CHAT_REMOVE_CONVERSATION,
  CHAT_SET_ACTIVE,
  CHAT_SET_MESSAGES,
  CHAT_ADD_MESSAGE,
  CHAT_SET_LOADING,
  CHAT_SET_ERROR,
} from '../reducers/chatReducer';

// Fetch all conversations for the user
export function fetchConversationsAction(): AppThunk {
  return async (dispatch) => {
    dispatch({ type: CHAT_SET_LOADING, payload: true });
    try {
      const { data } = await axiosInstance.get<ConversationsResponse>('/api/conversations');
      dispatch({ type: CHAT_SET_CONVERSATIONS, payload: data.conversations });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load conversations.';
      dispatch({ type: CHAT_SET_ERROR, payload: message });
    } finally {
      dispatch({ type: CHAT_SET_LOADING, payload: false });
    }
  };
}

// Create a new conversation and return its id
export function createConversationAction(): AppThunk<Promise<string | null>> {
  return async (dispatch) => {
    try {
      const { data } = await axiosInstance.post<{ conversation_id: string }>(
        '/api/chat/create_conversation'
      );
      const newConv: Conversation = {
        id: data.conversation_id,
        user_id: '',
        title: 'New Conversation',
        message_ids: [],
        last_active: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
      dispatch({ type: CHAT_ADD_CONVERSATION, payload: newConv });
      return data.conversation_id;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create conversation.';
      dispatch({ type: CHAT_SET_ERROR, payload: message });
      return null;
    }
  };
}

// Load a conversation and its messages
export function loadConversationAction(conversationId: string): AppThunk {
  return async (dispatch) => {
    dispatch({ type: CHAT_SET_LOADING, payload: true });
    dispatch({ type: CHAT_SET_MESSAGES, payload: [] });
    try {
      const { data } =
        await axiosInstance.get<ConversationDetailResponse>(`/api/chat/${conversationId}`);
      const { messages, ...conversation } = data;
      dispatch({ type: CHAT_SET_ACTIVE, payload: conversation });
      dispatch({ type: CHAT_SET_MESSAGES, payload: messages });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load conversation.';
      dispatch({ type: CHAT_SET_ERROR, payload: message });
    } finally {
      dispatch({ type: CHAT_SET_LOADING, payload: false });
    }
  };
}

// Send a chat message with optimistic UI
export function sendMessageAction(
  conversationId: string,
  userMessage: string,
  userId: string
): AppThunk {
  return async (dispatch) => {
    // Optimistic: add user message immediately before API call
    const optimisticUserMsg: Message = {
      id: `optimistic-${Date.now()}`,
      role: 'user',
      content: userMessage,
      conversation_id: conversationId,
      token_count: userMessage.split(' ').length,
      created_at: new Date().toISOString(),
    };
    dispatch({ type: CHAT_ADD_MESSAGE, payload: optimisticUserMsg });
    dispatch({ type: CHAT_SET_LOADING, payload: true });

    try {
      const { data } = await axiosInstance.post<ChatResponse>('/api/chat', {
        message: userMessage,
        conversation_id: conversationId,
        user_id: userId,
      });

      const assistantMsg: Message = {
        id: data.message_ids?.[1] ?? `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.response,
        conversation_id: conversationId,
        token_count: data.response.split(' ').length,
        created_at: new Date().toISOString(),
        intent: data.intent,
      };
      dispatch({ type: CHAT_ADD_MESSAGE, payload: assistantMsg });
    } catch (err: unknown) {
      const message = extractErrorMessage(err, 'Failed to send message.');
      dispatch({ type: CHAT_SET_ERROR, payload: message });

      // Surface the failure inline in the conversation (e.g. a guardrail rejection)
      // instead of silently leaving the user's message with no reply.
      dispatch({
        type: CHAT_ADD_MESSAGE,
        payload: {
          id: `system-${Date.now()}`,
          role: 'system',
          content: message,
          conversation_id: conversationId,
          token_count: 0,
          created_at: new Date().toISOString(),
        },
      });
    } finally {
      dispatch({ type: CHAT_SET_LOADING, payload: false });
    }
  };
}

function extractErrorMessage(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === 'string') return detail;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

function isAxiosError(err: unknown): err is { response?: { data?: { detail?: unknown } } } {
  return typeof err === 'object' && err !== null && 'isAxiosError' in err;
}

// Delete a conversation
export function deleteConversationAction(conversationId: string): AppThunk {
  return async (dispatch) => {
    try {
      await axiosInstance.delete(`/api/conversations/${conversationId}`);
      dispatch({ type: CHAT_REMOVE_CONVERSATION, payload: conversationId });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete conversation.';
      dispatch({ type: CHAT_SET_ERROR, payload: message });
    }
  };
}
