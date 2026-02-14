'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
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
import { BookStatus, Genre } from '@/lib/types';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Search } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface AddBookDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AddBookDialog({
  open,
  onOpenChange,
  onSuccess,
}: AddBookDialogProps) {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    description: '',
    coverImageUrl: '',
    totalPages: '',
    status: 'WANT_TO_READ' as BookStatus,
    rating: '',
    genreId: '',
    publishedDate: '',
    publisher: '',
    language: '',
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const { data: genres } = useQuery<Genre[]>({
    queryKey: ['genres'],
    queryFn: async () => {
      const response = await api.get('/genres');
      return response.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      await api.post('/books', data);
    },
    onSuccess: () => {
      toast.success('Book added successfully');
      onSuccess?.();
      onOpenChange(false);
      resetForm();
    },
    onError: () => {
      toast.error('Failed to add book');
    },
  });

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const response = await api.get(`/google-books/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchResults(response.data.books || []);
    } catch (error) {
      toast.error('Failed to search books');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectBook = (book: any) => {
    setFormData({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      description: book.description || '',
      coverImageUrl: book.coverImageUrl || '',
      totalPages: book.totalPages?.toString() || '',
      status: 'WANT_TO_READ',
      rating: '',
      genreId: '',
      publishedDate: book.publishedDate || '',
      publisher: book.publisher || '',
      language: book.language || '',
    });
    setSearchResults([]);
    setSearchQuery('');
  };

  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      isbn: '',
      description: '',
      coverImageUrl: '',
      totalPages: '',
      status: 'WANT_TO_READ',
      rating: '',
      genreId: '',
      publishedDate: '',
      publisher: '',
      language: '',
    });
    setSearchQuery('');
    setSearchResults([]);
  };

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

    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Book</DialogTitle>
          <DialogDescription>
            Search for a book or add it manually
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search by title, author, or ISBN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button
              type="button"
              onClick={handleSearch}
              disabled={isSearching}
              variant="secondary"
            >
              <Search className="h-4 w-4" />
            </Button>
          </div>

          {searchResults.length > 0 && (
            <div className="max-h-[200px] overflow-y-auto border rounded-md p-2 space-y-2">
              {searchResults.map((book, index) => (
                <div
                  key={index}
                  className="p-2 hover:bg-accent rounded-md cursor-pointer flex gap-3"
                  onClick={() => handleSelectBook(book)}
                >
                  {book.coverImageUrl && (
                    <img
                      src={book.coverImageUrl}
                      alt={book.title}
                      className="w-12 h-16 object-cover rounded"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{book.title}</p>
                    <p className="text-xs text-muted-foreground">{book.author}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Separator />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="author">Author *</Label>
                <Input
                  id="author"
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
                <Label htmlFor="isbn">ISBN</Label>
                <Input
                  id="isbn"
                  value={formData.isbn}
                  onChange={(e) =>
                    setFormData({ ...formData, isbn: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalPages">Total Pages</Label>
                <Input
                  id="totalPages"
                  type="number"
                  min="1"
                  value={formData.totalPages}
                  onChange={(e) =>
                    setFormData({ ...formData, totalPages: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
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
                <Label htmlFor="genre">Genre</Label>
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="coverImageUrl">Cover Image URL</Label>
              <Input
                id="coverImageUrl"
                value={formData.coverImageUrl}
                onChange={(e) =>
                  setFormData({ ...formData, coverImageUrl: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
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
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Adding...' : 'Add Book'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
