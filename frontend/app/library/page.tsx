'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/app-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useBooks } from '@/hooks/use-books';
import { BookStatus } from '@/types';
import { Plus, Search, FileText } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { getReadingPercentage, getBackendFileUrl, formatBookStatus } from '@/lib/utils';

export default function LibraryPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<BookStatus | ''>('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const { data: booksData, isLoading } = useBooks({
    search,
    status: status || undefined,
    sortBy,
    sortOrder,
    limit: 50,
  });

  const statusOptions = [
    { value: '', label: 'All Books' },
    { value: BookStatus.READING, label: 'Reading' },
    { value: BookStatus.COMPLETED, label: 'Completed' },
    { value: BookStatus.WANT_TO_READ, label: 'Want to Read' },
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'Date Added' },
    { value: 'title', label: 'Title' },
    { value: 'author', label: 'Author' },
    { value: 'updatedAt', label: 'Recently Updated' },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Library</h1>
            <p className="text-muted-foreground mt-2">
              {booksData?.total || 0} books in your collection
            </p>
          </div>
          <Link href="/library/add">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Book
            </Button>
          </Link>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by title or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value as BookStatus | '')}>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </Select>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading books...</p>
          </div>
        ) : !booksData?.data?.length ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground mb-4">No books found</p>
              <Link href="/library/add">
                <Button>Add Your First Book</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {booksData.data.map((book) => (
              <Link key={book.id} href={`/books/${book.id}`}>
                <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
                  <div className="aspect-[2/3] relative bg-muted">
                    {book.coverImage ? (
                      <Image
                        src={getBackendFileUrl(book.coverImage)}
                        alt={book.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        No cover
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold line-clamp-2 mb-1">{book.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">{book.author}</p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant={
                          book.status === BookStatus.READING
                            ? 'default'
                            : book.status === BookStatus.COMPLETED
                            ? 'secondary'
                            : 'outline'
                        }
                      >
                        {formatBookStatus(book.status)}
                      </Badge>
                      {book.rating && (
                        <div className="flex items-center gap-1">
                          <span className="text-yellow-500">★</span>
                          <span className="text-sm font-medium">{book.rating}</span>
                        </div>
                      )}
                      {book.pdfFile && (
                        <Badge variant="outline" className="text-xs">
                          <FileText className="w-3 h-3 mr-1" />
                          PDF
                        </Badge>
                      )}
                    </div>

                    {book.progress && book.progress.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-muted-foreground">Progress</span>
                          <span className="text-xs font-medium">
                            {getReadingPercentage(
                              book.progress[0].pagesRead,
                              book.totalPages || 0
                            )}
                            %
                          </span>
                        </div>
                        <Progress
                          value={getReadingPercentage(
                            book.progress[0].pagesRead,
                            book.totalPages || 0
                          )}
                          className="h-2"
                        />
                      </div>
                    )}

                    {book.genre && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {typeof book.genre === 'string' ? book.genre : book.genre.name}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
