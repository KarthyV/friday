import type { Metadata } from 'next';
import RegisterForm from '@/components/auth/RegisterForm';

export const metadata: Metadata = {
  title: 'Create Account – Friday',
  description: 'Create your Friday AI assistant account.',
};

export default function RegisterPage() {
  return <RegisterForm />;
}
