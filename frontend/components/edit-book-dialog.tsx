'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Book, BookStatus, Genre } from '@/lib/types';
import api from '@/lib/api';
import { toast } from 'sonner';

interface EditBookDialogProps {
  book: Book;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditBookDialog({ book, open, onOpenChange }: EditBookDialogProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: book.title,
    author: book.author,
    isbn: book.isbn || '',
    description: book.description || '',
    coverImageUrl: book.coverImageUrl || '',
    totalPages: book.totalPages?.toString() || '',
    status: book.status,
    rating: book.rating?.toString() || '',
    genreId: book.genreId || '',
    publishedDate: book.publishedDate || '',
    publisher: book.publisher || '',
    language: book.language || '',
  });

  useEffect(() => {
    if (open) {
      setFormData({
        title: book.title,
        author: book.author,
        isbn: book.isbn || '',
        description: book.description || '',
        coverImageUrl: book.coverImageUrl || '',
        totalPages: book.totalPages?.toString() || '',
        status: book.status,
        rating: book.rating?.toString() || '',
        genreId: book.genreId || '',
        publishedDate: book.publishedDate || '',
        publisher: book.publisher || '',
        language: book.language || '',
      });
    }
  }, [book, open]);

  const { data: genres } = useQuery<Genre[]>({
    queryKey: ['genres'],
    queryFn: async () => {
      const response = await api.get('/genres');
      return response.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      await api.patch(`/books/${book.id}`, data);
    },
    onSuccess: () => {
      toast.success('Book updated successfully');
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
      onOpenChange(false);
    },
    onError: () => {
      toast.error('Failed to update book');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = {
      title: formData.title,
      author: formData.author,
      status: formData.status,
    };

    if (formData.isbn) data.isbn = formData.isbn;
    if (formData.description) data.description = formData.description;
    if (formData.coverImageUrl) data.coverImageUrl = formData.coverImageUrl;
    if (formData.totalPages) data.totalPages = parseInt(formData.totalPages);
    if (formData.rating) data.rating = parseInt(formData.rating);
    if (formData.genreId) data.genreId = formData.genreId;
    if (formData.publishedDate) data.publishedDate = formData.publishedDate;
    if (formData.publisher) data.publisher = formData.publisher;
    if (formData.language) data.language = formData.language;

    updateMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Book</DialogTitle>
          <DialogDescription>Update book information</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title *</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-author">Author *</Label>
              <Input
                id="edit-author"
                value={formData.author}
                onChange={(e) =>
                  setFormData({ ...formData, author: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-isbn">ISBN</Label>
              <Input
                id="edit-isbn"
                value={formData.isbn}
                onChange={(e) =>
                  setFormData({ ...formData, isbn: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-totalPages">Total Pages</Label>
              <Input
                id="edit-totalPages"
                type="number"
                min="1"
                value={formData.totalPages}
                onChange={(e) =>
                  setFormData({ ...formData, totalPages: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: BookStatus) =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WANT_TO_READ">Want to Read</SelectItem>
                  <SelectItem value="READING">Reading</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-genre">Genre</Label>
              <Select
                value={formData.genreId}
                onValueChange={(value) =>
                  setFormData({ ...formData, genreId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select genre" />
                </SelectTrigger>
                <SelectContent>
                  {genres?.map((genre) => (
                    <SelectItem key={genre.id} value={genre.id}>
                      {genre.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-rating">Rating (1-5)</Label>
              <Input
                id="edit-rating"
                type="number"
                min="1"
                max="5"
                value={formData.rating}
                onChange={(e) =>
                  setFormData({ ...formData, rating: e.target.value })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-coverImageUrl">Cover Image URL</Label>
            <Input
              id="edit-coverImageUrl"
              value={formData.coverImageUrl}
              onChange={(e) =>
                setFormData({ ...formData, coverImageUrl: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              id="edit-description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Updating...' : 'Update Book'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
