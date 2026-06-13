'use client';

import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { loginAction, registerAction, logoutAction, clearAuthError } from '@/store/actions/authActions';

export function useAuth() {
  const dispatch = useDispatch<AppDispatch>();
  const auth = useSelector((state: RootState) => state.auth);

  const login = (email: string, password: string) =>
    dispatch(loginAction(email, password));

  const register = (name: string, email: string, password: string) =>
    dispatch(registerAction(name, email, password));

  const logout = () => dispatch(logoutAction());

  const clearError = () => dispatch(clearAuthError());

  return {
    ...auth,
    login,
    register,
    logout,
    clearError,
  };
}
