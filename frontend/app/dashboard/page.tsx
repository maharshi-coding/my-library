'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BookOpen, BookMarked, CheckCircle2, Clock, FileText } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/api';
import { formatDate, getReadingPercentage, getBackendFileUrl, formatBookStatus } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());
  const user = useAuthStore((state) => state.user);
  
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [recentBooks, setRecentBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    // Fetch statistics and recent books
    const fetchData = async () => {
      try {
        const [statsRes, booksRes] = await Promise.all([
          api.get('/books/statistics'),
          api.get('/books?limit=5&sortBy=updatedAt&sortOrder=desc'),
        ]);
        setStats(statsRes.data);
        setRecentBooks(booksRes.data.data || []);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [mounted, isAuthenticated, router]);

  // Avoid hydration mismatch: render same shell until client has mounted and
  // rehydrated auth from localStorage. Never return null on first paint.
  if (!mounted || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/dashboard" className="flex items-center gap-2">
                <BookOpen className="h-8 w-8 text-primary" />
                <span className="text-2xl font-bold">My Library</span>
              </Link>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {!mounted ? 'Loading...' : 'Redirecting to login...'}
            </p>
          </div>
        </main>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Books',
      value: stats?.totalBooks || 0,
      icon: BookOpen,
      color: 'text-blue-600',
      description: 'in your library',
    },
    {
      title: 'Currently Reading',
      value: stats?.readingBooks || 0,
      icon: Clock,
      color: 'text-orange-600',
      description: 'books in progress',
    },
    {
      title: 'Completed',
      value: stats?.completedBooks || 0,
      icon: CheckCircle2,
      color: 'text-green-600',
      description: 'books finished',
    },
    {
      title: 'Want to Read',
      value: stats?.wantToReadBooks || 0,
      icon: BookMarked,
      color: 'text-purple-600',
      description: 'on your wishlist',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">My Library</span>
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">{user?.email}</span>
              <Link href="/library">
                <Button variant="outline">Go to Library</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Welcome back, {user?.name || 'Reader'}!
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading your statistics...</p>
            </div>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {statCards.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <Card key={stat.title}>
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                        <Icon className={`h-4 w-4 ${stat.color}`} />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <p className="text-xs text-muted-foreground">{stat.description}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {stats && (
                <div className="grid gap-6 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Reading Stats</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Total Pages</span>
                        <span className="text-2xl font-bold">{stats.totalPages || 0}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Pages Read</span>
                        <span className="text-2xl font-bold">{stats.pagesRead || 0}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Completion Rate</span>
                        <span className="text-2xl font-bold">
                          {stats.totalPages > 0
                            ? Math.round((stats.pagesRead / stats.totalPages) * 100)
                            : 0}
                          %
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Top Genres</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {stats.topGenres && stats.topGenres.length > 0 ? (
                        <div className="space-y-3">
                          {stats.topGenres.map((item: any, index: number) => (
                            <div key={index} className="flex items-center justify-between">
                              <span className="text-sm">{item.genre}</span>
                              <Badge variant="secondary">{item.count} books</Badge>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No genres yet</p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Recent Books</CardTitle>
                    <Link href="/library">
                      <Button variant="outline" size="sm">
                        View All
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {recentBooks.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground mb-4">No books in your library yet</p>
                      <Link href="/library/add">
                        <Button>Add Your First Book</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentBooks.map((book: any) => {
                        const latestProgress =
                          book.progress && book.progress.length > 0 ? book.progress[0] : null;
                        const percentage = latestProgress
                          ? getReadingPercentage(latestProgress.pagesRead, book.totalPages || 0)
                          : 0;

                        return (
                          <Link key={book.id} href={`/books/${book.id}`}>
                            <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-accent transition-colors cursor-pointer border">
                              <div className="w-16 h-24 relative flex-shrink-0 bg-muted rounded overflow-hidden">
                                {book.coverImageUrl ? (
                                  <Image
                                    src={getBackendFileUrl(book.coverImageUrl)}
                                    alt={book.title}
                                    fill
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                                    No cover
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold truncate">{book.title}</h3>
                                <p className="text-sm text-muted-foreground truncate">{book.author}</p>
                                {book.genre && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {typeof book.genre === 'string' ? book.genre : book.genre.name}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge variant="secondary" className="text-xs">
                                    {formatBookStatus(book.status)}
                                  </Badge>
                                  {book.rating && (
                                    <div className="flex items-center gap-1">
                                      <span className="text-yellow-500 text-sm">★</span>
                                      <span className="text-xs font-medium">{book.rating}/5</span>
                                    </div>
                                  )}
                                  {book.pdfFile && (
                                    <Badge variant="outline" className="text-xs">
                                      <FileText className="w-3 h-3 mr-1" />
                                      PDF
                                    </Badge>
                                  )}
                                </div>
                                {latestProgress && (
                                  <div className="mt-3">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-xs text-muted-foreground">Progress</span>
                                      <span className="text-xs font-medium">{percentage}%</span>
                                    </div>
                                    <Progress value={percentage} className="h-2" />
                                  </div>
                                )}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
