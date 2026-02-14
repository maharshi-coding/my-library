'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { BookOpen, BarChart3, Library, NotebookPen, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/lib/stores/auth-store';

export default function GetStartedPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  // If a logged-in user somehow lands here, send them to the dashboard
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-5xl mx-auto px-4 py-10 md:py-16">
        <header className="flex items-center justify-between mb-10">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight">My Library</span>
          </Link>

          <div className="flex gap-3">
            <Button asChild variant="outline" size="sm">
              <Link href="/auth/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/auth/register">Create account</Link>
            </Button>
          </div>
        </header>

        <main className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start">
          <section className="space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Turn your reading into a
              <span className="text-primary"> personal library</span>.
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl">
              My Library helps you keep track of every book you own, what you&apos;re reading,
              and what you want to read next—complete with progress, notes, and rich stats.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href="/auth/register">Get started free</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/auth/login">I already have an account</Link>
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 pt-4">
              <div className="rounded-xl bg-background/80 backdrop-blur border p-4 flex gap-3">
                <div className="mt-1">
                  <Library className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold mb-1">One place for every book</h2>
                  <p className="text-sm text-muted-foreground">
                    Capture your entire collection with status, genre, and key details so you
                    never lose track of a title again.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-background/80 backdrop-blur border p-4 flex gap-3">
                <div className="mt-1">
                  <NotebookPen className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold mb-1">Progress & personal notes</h2>
                  <p className="text-sm text-muted-foreground">
                    Log pages read, store highlights or reflections, and pick up exactly where
                    you left off.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-background/80 backdrop-blur border p-4 flex gap-3">
                <div className="mt-1">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold mb-1">See your reading trends</h2>
                  <p className="text-sm text-muted-foreground">
                    Visualize how much you&apos;re reading, which genres you gravitate toward,
                    and how your library grows over time.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-background/80 backdrop-blur border p-4 flex gap-3">
                <div className="mt-1">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold mb-1">Store digital copies</h2>
                  <p className="text-sm text-muted-foreground">
                    Attach PDFs to books so you can read and download them from your library on
                    any device.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border bg-background/80 backdrop-blur p-5 shadow-sm">
              <p className="text-sm font-medium text-primary mb-2 uppercase tracking-wide">
                How it works
              </p>
              <ol className="space-y-3 text-sm text-muted-foreground list-decimal list-inside">
                <li>Create your free account.</li>
                <li>Add books manually or by importing details.</li>
                <li>Track progress, ratings, and notes as you read.</li>
                <li>Use your dashboard to see stats and discover what to read next.</li>
              </ol>
            </div>

            <div className="rounded-2xl border bg-background/80 backdrop-blur p-5 text-sm text-muted-foreground">
              <p className="font-semibold mb-1">Designed for readers</p>
              <p>
                Whether you&apos;re managing a small personal shelf or a large collection,
                My Library keeps everything organized, searchable, and always up to date.
              </p>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}

