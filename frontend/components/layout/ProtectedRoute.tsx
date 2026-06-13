'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Wraps any page that requires authentication.
 * Redirects to /login if the user is not authenticated.
 * Shows nothing while checking auth (prevents flash of content).
 */
export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const { isAuthenticated, token } = useAuth();

  useEffect(() => {
    // If no token in Redux (not yet hydrated from localStorage) and no token in storage, redirect
    const storedToken = localStorage.getItem('friday_token');
    if (!isAuthenticated && !storedToken) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  // Don't render children until auth is confirmed
  if (!isAuthenticated && typeof window !== 'undefined' && !localStorage.getItem('friday_token')) {
    return null;
  }

  return <>{children}</>;
}
