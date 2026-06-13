import axiosInstance from '@/lib/axios';
import { User, LoginResponse, RegisterResponse } from '@/types';
import { AppThunk } from '@/store';
import {
  AUTH_LOGIN_REQUEST,
  AUTH_LOGIN_SUCCESS,
  AUTH_LOGIN_FAILURE,
  AUTH_LOGOUT,
  AUTH_RESTORE,
  AUTH_CLEAR_ERROR,
} from '../reducers/authReducer';

// Persist auth to localStorage
function persistAuth(token: string, user: User) {
  localStorage.setItem('friday_token', token);
  localStorage.setItem('friday_user', JSON.stringify(user));
}

function clearPersistedAuth() {
  localStorage.removeItem('friday_token');
  localStorage.removeItem('friday_user');
}

// Login action
export function loginAction(email: string, password: string): AppThunk {
  return async (dispatch) => {
    dispatch({ type: AUTH_LOGIN_REQUEST });
    try {
      const { data } = await axiosInstance.post<LoginResponse>('/auth/login', { email, password });

      // Fetch user profile after login
      const profileRes = await axiosInstance.get<User>('/api/user/profile', {
        headers: { Authorization: `Bearer ${data.token}` },
      });

      persistAuth(data.token, profileRes.data);
      dispatch({
        type: AUTH_LOGIN_SUCCESS,
        payload: { token: data.token, user: profileRes.data },
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Login failed. Please check your credentials.';
      dispatch({ type: AUTH_LOGIN_FAILURE, payload: message });
    }
  };
}

// Register action (auto-logs in after registration)
export function registerAction(name: string, email: string, password: string): AppThunk {
  return async (dispatch) => {
    dispatch({ type: AUTH_LOGIN_REQUEST });
    try {
      await axiosInstance.post<RegisterResponse>('/auth/register', { name, email, password });

      // Auto-login
      const { data } = await axiosInstance.post<LoginResponse>('/auth/login', { email, password });
      const profileRes = await axiosInstance.get<User>('/api/user/profile', {
        headers: { Authorization: `Bearer ${data.token}` },
      });

      persistAuth(data.token, profileRes.data);
      dispatch({
        type: AUTH_LOGIN_SUCCESS,
        payload: { token: data.token, user: profileRes.data },
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Registration failed. Please try again.';
      dispatch({ type: AUTH_LOGIN_FAILURE, payload: message });
    }
  };
}

// Logout action
export function logoutAction(): AppThunk {
  return (dispatch) => {
    clearPersistedAuth();
    dispatch({ type: AUTH_LOGOUT });
  };
}

// Restore auth state from localStorage (called on app boot)
export function restoreAuthAction(): AppThunk {
  return (dispatch) => {
    const token = localStorage.getItem('friday_token');
    const userRaw = localStorage.getItem('friday_user');
    if (token && userRaw) {
      try {
        const user: User = JSON.parse(userRaw);
        dispatch({ type: AUTH_RESTORE, payload: { token, user } });
      } catch {
        clearPersistedAuth();
      }
    }
  };
}

// Clear auth error
export function clearAuthError(): AppThunk {
  return (dispatch) => {
    dispatch({ type: AUTH_CLEAR_ERROR });
  };
}
