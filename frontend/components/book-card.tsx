'use client';

import { useState } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Book, BookStatus } from '@/lib/types';
import { MoreVertical, Edit, Trash, Star } from 'lucide-react';
import { EditBookDialog } from './edit-book-dialog';
import Image from 'next/image';

interface BookCardProps {
  book: Book;
  onDelete: (id: string) => void;
}

const statusColors = {
  READING: 'bg-blue-500',
  COMPLETED: 'bg-green-500',
  WANT_TO_READ: 'bg-yellow-500',
};

const statusLabels = {
  READING: 'Reading',
  COMPLETED: 'Completed',
  WANT_TO_READ: 'Want to Read',
};

export function BookCard({ book, onDelete }: BookCardProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const currentProgress = book.progress?.[0]?.pagesRead || 0;
  const progressPercentage = book.totalPages
    ? Math.min(100, (currentProgress / book.totalPages) * 100)
    : 0;

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
        <div className="relative h-[200px] bg-muted">
          {book.coverImageUrl ? (
            <Image
              src={book.coverImageUrl}
              alt={book.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-4xl text-muted-foreground">📚</span>
            </div>
          )}
          <div className="absolute top-2 right-2 flex gap-2">
            <Badge className={statusColors[book.status]}>
              {statusLabels[book.status]}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 rounded-full"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(book.id)}
                  className="text-destructive"
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg line-clamp-1">{book.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-1">
            {book.author}
          </p>
          {book.rating && (
            <div className="flex items-center gap-1 mt-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < book.rating!
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          )}
          {book.status === 'READING' && book.totalPages && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>
                  {currentProgress} / {book.totalPages} pages
                </span>
                <span>{progressPercentage.toFixed(0)}%</span>
              </div>
              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="p-4 pt-0">
          {book.genre && (
            <Badge variant="outline" className="text-xs">
              {book.genre.name}
            </Badge>
          )}
        </CardFooter>
      </Card>

      <EditBookDialog
        book={book}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />
    </>
  );
}
