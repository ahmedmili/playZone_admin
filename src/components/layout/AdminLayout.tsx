'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { Sidebar } from './Sidebar';
import { Loader2 } from 'lucide-react';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      try {
        await checkAuth();
      } catch (error) {
        router.push('/login');
      }
    };

    if (!isAuthenticated && !isLoading) {
      initAuth();
    }
  }, [isAuthenticated, isLoading, checkAuth, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-screen overflow-hidden bg-gray-50 flex">
      <Sidebar />
      <main className="flex-1 ml-64 h-screen overflow-y-auto overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
