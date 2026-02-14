'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select } from '@/components/ui/select';
import {
  useBook,
  useUpdateBook,
  useDeleteBook,
  useUpdateReadingProgress,
  useUpdateRating,
  useCreateNote,
} from '@/hooks/use-books';
import { BookStatus } from '@/types';
import { ArrowLeft, Edit, Star, Trash2, FileText, Download, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { getReadingPercentage, formatDate, getBackendFileUrl, formatBookStatus } from '@/lib/utils';
import { toast } from 'sonner';

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params.id as string;

  const { data: book, isLoading } = useBook(bookId);
  const updateBook = useUpdateBook(bookId);
  const deleteBook = useDeleteBook();
  const updateProgress = useUpdateReadingProgress(bookId);
  const updateRating = useUpdateRating(bookId);
  const createNote = useCreateNote(bookId);

  const [isEditing, setIsEditing] = useState(false);
  const [editedStatus, setEditedStatus] = useState<BookStatus>();
  const [pagesRead, setPagesRead] = useState<number>(0);
  const [newNote, setNewNote] = useState('');
  const [ratingValue, setRatingValue] = useState(0);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading book...</p>
        </div>
      </AppLayout>
    );
  }

  if (!book) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Book not found</p>
          <Link href="/library">
            <Button className="mt-4">Back to Library</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const handleStatusUpdate = async () => {
    if (editedStatus && editedStatus !== book.status) {
      updateBook.mutate({ status: editedStatus }, {
        onSuccess: () => setIsEditing(false),
      });
    } else {
      setIsEditing(false);
    }
  };

  const handleProgressUpdate = () => {
    if (pagesRead >= 0 && pagesRead <= (book.totalPages || 0)) {
      updateProgress.mutate(pagesRead, {
        onSuccess: () => setPagesRead(0),
      });
    } else {
      toast.error('Invalid page number');
    }
  };

  const handleRatingUpdate = () => {
    if (ratingValue >= 1 && ratingValue <= 5) {
      updateRating.mutate(ratingValue, {
        onSuccess: () => setRatingValue(0),
      });
    }
  };

  const handleNoteCreate = () => {
    if (newNote.trim()) {
      createNote.mutate(newNote, {
        onSuccess: () => setNewNote(''),
      });
    }
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this book?')) {
      deleteBook.mutate(bookId, {
        onSuccess: () => router.push('/library'),
      });
    }
  };

  const latestProgress = book.progress && book.progress.length > 0 ? book.progress[0] : null;
  const percentage = latestProgress
    ? getReadingPercentage(latestProgress.pagesRead, book.totalPages || 0)
    : 0;

  const pdfUrl = book.pdfFile ? getBackendFileUrl(book.pdfFile) : '';
  const coverSrc =
    book.coverImageUrl || book.coverImage
      ? getBackendFileUrl(book.coverImageUrl || book.coverImage || '')
      : '';

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/library">
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{book.title}</h1>
            <p className="text-muted-foreground mt-1">by {book.author}</p>
          </div>
          <div className="flex items-center gap-2">
            {pdfUrl && (
              <>
                <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Read PDF
                  </Button>
                </a>
                <a href={pdfUrl} download>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </a>
              </>
            )}
            <Button variant="destructive" size="icon" onClick={handleDelete}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-1">
            <CardContent className="p-6">
              <div className="aspect-[2/3] relative bg-muted rounded-lg overflow-hidden mb-4">
                {coverSrc ? (
                  <Image src={coverSrc} alt={book.title} fill className="object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    No cover
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-medium mt-1">Status</span>
                  {isEditing ? (
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex flex-wrap gap-2 justify-end">
                        {[
                          { value: BookStatus.WANT_TO_READ, label: 'Want to Read' },
                          { value: BookStatus.READING, label: 'Reading' },
                          { value: BookStatus.COMPLETED, label: 'Completed' },
                        ].map((option) => {
                          const currentStatus = editedStatus || book.status;
                          const isActive = currentStatus === option.value;
                          return (
                            <Button
                              key={option.value}
                              type="button"
                              size="sm"
                              variant={isActive ? 'default' : 'outline'}
                              className="rounded-full text-xs px-3 py-1"
                              onClick={() => setEditedStatus(option.value)}
                            >
                              {option.label}
                            </Button>
                          );
                        })}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>
                          Cancel
                        </Button>
                        <Button size="sm" onClick={handleStatusUpdate}>
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Badge>{formatBookStatus(book.status)}</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => {
                          setIsEditing(true);
                          setEditedStatus(book.status);
                        }}
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>

                {book.isbn && (
                  <div>
                    <span className="text-sm font-medium">ISBN</span>
                    <p className="text-sm text-muted-foreground">{book.isbn}</p>
                  </div>
                )}

                {book.genre && (
                  <div>
                    <span className="text-sm font-medium">Genre</span>
                    <p className="text-sm text-muted-foreground">
                      {typeof book.genre === 'string' ? book.genre : book.genre.name}
                    </p>
                  </div>
                )}

                <div>
                  <span className="text-sm font-medium">Total Pages</span>
                  <p className="text-sm text-muted-foreground">{book.totalPages}</p>
                </div>

                <div>
                  <span className="text-sm font-medium">Added</span>
                  <p className="text-sm text-muted-foreground">{formatDate(book.createdAt)}</p>
                </div>

                {pdfUrl && (
                  <div className="pt-4 border-t">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium">PDF Available</span>
                    </div>
                    <div className="space-y-2">
                      <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="block">
                        <Button variant="outline" size="sm" className="w-full">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Open PDF
                        </Button>
                      </a>
                      <a href={pdfUrl} download className="block">
                        <Button variant="outline" size="sm" className="w-full">
                          <Download className="w-4 h-4 mr-2" />
                          Download PDF
                        </Button>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="md:col-span-2 space-y-6">
            {book.description && (
              <Card>
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{book.description}</p>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Reading Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Progress</span>
                    <span className="text-2xl font-bold">{percentage}%</span>
                  </div>
                  <Progress value={percentage} className="h-3" />
                  <p className="text-sm text-muted-foreground mt-2">
                    {latestProgress?.pagesRead || 0} of {book.totalPages || 0} pages
                  </p>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="pagesRead" className="text-sm">
                      Update pages read
                    </Label>
                    <Input
                      id="pagesRead"
                      type="number"
                      min="0"
                      max={book.totalPages || 0}
                      value={pagesRead}
                      onChange={(e) => setPagesRead(Number(e.target.value))}
                      placeholder={`0 - ${book.totalPages || 0}`}
                    />
                  </div>
                  <Button onClick={handleProgressUpdate} className="mt-6">
                    Update
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rating</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {book.rating && (
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-6 h-6 ${
                            star <= book.rating!
                              ? 'fill-yellow-500 text-yellow-500'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xl font-bold">{book.rating}/5</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <div className="flex-1">
                    <Label htmlFor="rating" className="text-sm">
                      {book.rating ? 'Update rating' : 'Add rating'}
                    </Label>
                    <Select
                      id="rating"
                      value={ratingValue}
                      onChange={(e) => setRatingValue(Number(e.target.value))}
                    >
                      <option value="0">Select rating</option>
                      <option value="1">1 Star</option>
                      <option value="2">2 Stars</option>
                      <option value="3">3 Stars</option>
                      <option value="4">4 Stars</option>
                      <option value="5">5 Stars</option>
                    </Select>
                  </div>
                  <Button onClick={handleRatingUpdate} className="mt-6">
                    {book.rating ? 'Update' : 'Add'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="newNote" className="text-sm">
                    Add a note
                  </Label>
                  <Textarea
                    id="newNote"
                    rows={3}
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Write your thoughts about this book..."
                  />
                  <Button onClick={handleNoteCreate} className="mt-2" size="sm">
                    Add Note
                  </Button>
                </div>

                <div className="space-y-3">
                  {book.notes && book.notes.length > 0 ? (
                    book.notes.map((note) => (
                      <div key={note.id} className="p-3 bg-muted rounded-lg">
                        <p className="text-sm">{note.content}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {formatDate(note.createdAt)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No notes yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
