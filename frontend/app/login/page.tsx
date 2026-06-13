import type { Metadata } from 'next';
import LoginForm from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Sign In – Friday',
  description: 'Sign in to your Friday AI assistant account.',
};

export default function LoginPage() {
  return <LoginForm />;
}
