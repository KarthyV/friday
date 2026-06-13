import type { ChatState, Conversation, Message } from '@/types';
export type { ChatState };

// Action type constants
export const CHAT_SET_CONVERSATIONS = 'CHAT_SET_CONVERSATIONS';
export const CHAT_ADD_CONVERSATION = 'CHAT_ADD_CONVERSATION';
export const CHAT_REMOVE_CONVERSATION = 'CHAT_REMOVE_CONVERSATION';
export const CHAT_SET_ACTIVE = 'CHAT_SET_ACTIVE';
export const CHAT_SET_MESSAGES = 'CHAT_SET_MESSAGES';
export const CHAT_ADD_MESSAGE = 'CHAT_ADD_MESSAGE';
export const CHAT_UPDATE_LAST_MESSAGE = 'CHAT_UPDATE_LAST_MESSAGE';
export const CHAT_SET_LOADING = 'CHAT_SET_LOADING';
export const CHAT_SET_ERROR = 'CHAT_SET_ERROR';
export const CHAT_CLEAR = 'CHAT_CLEAR';

interface SetConversationsAction {
  type: typeof CHAT_SET_CONVERSATIONS;
  payload: Conversation[];
}
interface AddConversationAction {
  type: typeof CHAT_ADD_CONVERSATION;
  payload: Conversation;
}
interface RemoveConversationAction {
  type: typeof CHAT_REMOVE_CONVERSATION;
  payload: string; // conversation id
}
interface SetActiveAction {
  type: typeof CHAT_SET_ACTIVE;
  payload: Conversation | null;
}
interface SetMessagesAction {
  type: typeof CHAT_SET_MESSAGES;
  payload: Message[];
}
interface AddMessageAction {
  type: typeof CHAT_ADD_MESSAGE;
  payload: Message;
}
interface UpdateLastMessageAction {
  type: typeof CHAT_UPDATE_LAST_MESSAGE;
  payload: Partial<Message> & { id: string };
}
interface SetLoadingAction {
  type: typeof CHAT_SET_LOADING;
  payload: boolean;
}
interface SetErrorAction {
  type: typeof CHAT_SET_ERROR;
  payload: string | null;
}
interface ClearChatAction {
  type: typeof CHAT_CLEAR;
}

export type ChatAction =
  | SetConversationsAction
  | AddConversationAction
  | RemoveConversationAction
  | SetActiveAction
  | SetMessagesAction
  | AddMessageAction
  | UpdateLastMessageAction
  | SetLoadingAction
  | SetErrorAction
  | ClearChatAction;

const initialState: ChatState = {
  conversations: [],
  activeConversation: null,
  messages: [],
  loading: false,
  error: null,
};

export function chatReducer(state = initialState, action: ChatAction): ChatState {
  switch (action.type) {
    case CHAT_SET_CONVERSATIONS:
      return { ...state, conversations: action.payload };

    case CHAT_ADD_CONVERSATION:
      return {
        ...state,
        conversations: [action.payload, ...state.conversations],
      };

    case CHAT_REMOVE_CONVERSATION:
      return {
        ...state,
        conversations: state.conversations.filter((c) => c.id !== action.payload),
        activeConversation:
          state.activeConversation?.id === action.payload ? null : state.activeConversation,
      };

    case CHAT_SET_ACTIVE:
      return { ...state, activeConversation: action.payload };

    case CHAT_SET_MESSAGES:
      return { ...state, messages: action.payload };

    case CHAT_ADD_MESSAGE:
      return { ...state, messages: [...state.messages, action.payload] };

    // Used to update optimistic user message with real id / or update assistant placeholder
    case CHAT_UPDATE_LAST_MESSAGE: {
      const updated = state.messages.map((m) =>
        m.id === action.payload.id ? { ...m, ...action.payload } : m
      );
      return { ...state, messages: updated };
    }

    case CHAT_SET_LOADING:
      return { ...state, loading: action.payload };

    case CHAT_SET_ERROR:
      return { ...state, error: action.payload };

    case CHAT_CLEAR:
      return { ...initialState };

    default:
      return state;
  }
}
