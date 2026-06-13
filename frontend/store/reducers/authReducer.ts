import type { AuthState } from '@/types';
export type { AuthState };

// Action type constants
export const AUTH_LOGIN_REQUEST = 'AUTH_LOGIN_REQUEST';
export const AUTH_LOGIN_SUCCESS = 'AUTH_LOGIN_SUCCESS';
export const AUTH_LOGIN_FAILURE = 'AUTH_LOGIN_FAILURE';
export const AUTH_LOGOUT = 'AUTH_LOGOUT';
export const AUTH_RESTORE = 'AUTH_RESTORE';
export const AUTH_CLEAR_ERROR = 'AUTH_CLEAR_ERROR';

interface LoginRequestAction {
  type: typeof AUTH_LOGIN_REQUEST;
}
interface LoginSuccessAction {
  type: typeof AUTH_LOGIN_SUCCESS;
  payload: { token: string; user: AuthState['user'] };
}
interface LoginFailureAction {
  type: typeof AUTH_LOGIN_FAILURE;
  payload: string;
}
interface LogoutAction {
  type: typeof AUTH_LOGOUT;
}
interface RestoreAction {
  type: typeof AUTH_RESTORE;
  payload: { token: string; user: AuthState['user'] };
}
interface ClearErrorAction {
  type: typeof AUTH_CLEAR_ERROR;
}

export type AuthAction =
  | LoginRequestAction
  | LoginSuccessAction
  | LoginFailureAction
  | LogoutAction
  | RestoreAction
  | ClearErrorAction;

const initialState: AuthState = {
  token: null,
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

export function authReducer(state = initialState, action: AuthAction): AuthState {
  switch (action.type) {
    case AUTH_LOGIN_REQUEST:
      return { ...state, loading: true, error: null };

    case AUTH_LOGIN_SUCCESS:
      return {
        ...state,
        loading: false,
        isAuthenticated: true,
        token: action.payload.token,
        user: action.payload.user,
        error: null,
      };

    case AUTH_LOGIN_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case AUTH_LOGOUT:
      return { ...initialState };

    case AUTH_RESTORE:
      return {
        ...state,
        isAuthenticated: true,
        token: action.payload.token,
        user: action.payload.user,
      };

    case AUTH_CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
}
