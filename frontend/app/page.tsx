import { redirect } from 'next/navigation';

// Root page immediately redirects to /chat (which ProtectedRoute guards)
export default function Home() {
  redirect('/chat');
}
