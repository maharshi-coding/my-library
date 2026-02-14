'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';
import { Button } from '@/components/ui/button';
import { BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center space-y-8 p-8">
        <div className="flex justify-center">
          <BookOpen className="h-24 w-24 text-primary" />
        </div>
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight">My Library</h1>
          <p className="text-xl text-muted-foreground max-w-md mx-auto">
            Organize, track, and manage your personal book collection digitally
          </p>
        </div>
        <div className="flex gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/signup">Get Started</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/login">Sign In</Link>
          </Button>
        </div>
        <div className="pt-8 space-y-2 text-sm text-muted-foreground">
          <p>✨ Track your reading progress</p>
          <p>📚 Organize your books by status and genre</p>
          <p>📊 View your reading statistics</p>
          <p>🔍 Search books using Google Books API</p>
        </div>
      </div>
    </div>
  );
}
