// All shared TypeScript interfaces for the Friday AI chatbot

export interface User {
  id: string;
  name: string;
  email: string;
  language: string;
  tone: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  conversation_id: string;
  token_count: number;
  created_at: string;
  intent?: string;
  document_id?: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title?: string;
  message_ids: string[];
  last_active: string;
  created_at: string;
}

// Redux State Shapes
export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface ChatState {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  messages: Message[];
  loading: boolean;
  error: string | null;
}

export interface UIState {
  sidebarOpen: boolean;
  isRecording: boolean;
  isUploading: boolean;
}

export interface RootState {
  auth: AuthState;
  chat: ChatState;
  ui: UIState;
}

// API Response types
export interface LoginResponse {
  user_id: string;
  token: string;
}

export interface RegisterResponse {
  user_id: string;
  token: string;
}

export interface ChatResponse {
  response: string;
  intent: string;
  context: string;
  message_ids: string[];
}

export interface VoiceResponse {
  status: string;
  transcription: string;
  response: ChatResponse;
}

export interface ConversationsResponse {
  status: string;
  conversations: Conversation[];
}

export interface ConversationDetailResponse extends Conversation {
  messages: Message[];
}
