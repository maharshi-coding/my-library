import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Book, BookStatus, PaginatedResponse, DashboardStats } from '@/types';
import { toast } from 'sonner';
import { useAuthStore } from '@/lib/stores/auth-store';

interface BookQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: BookStatus;
  genre?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateBookData {
  title: string;
  author: string;
  isbn?: string;
  genre?: string;
  description?: string;
  coverImageUrl?: string;
  pdfFile?: string;
  totalPages?: number;
  status?: BookStatus;
  rating?: number;
  genreId?: string;
  publishedDate?: string;
  publisher?: string;
  language?: string;
}

export function useBooks(query: BookQuery = {}) {
  const userId = useAuthStore((state) => state.user?.id);
  
  return useQuery({
    queryKey: ['books', userId, query],
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<Book>>('/books', { params: query });
      return response.data;
    },
    enabled: !!userId,
  });
}

export function useBook(bookId: string) {
  const userId = useAuthStore((state) => state.user?.id);
  
  return useQuery({
    queryKey: ['book', userId, bookId],
    queryFn: async () => {
      const response = await api.get<Book>(`/books/${bookId}`);
      return response.data;
    },
    enabled: !!bookId && !!userId,
  });
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);

  return useMutation({
    mutationFn: async (data: CreateBookData) => {
      const response = await api.post('/books', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books', userId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats', userId] });
      toast.success('Book added successfully!');
    },
    onError: (error: any) => {
      console.error('Failed to add book:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to add book');
    },
  });
}

export function useUpdateBook(bookId: string) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);

  return useMutation({
    mutationFn: async (data: Partial<CreateBookData>) => {
      const response = await api.patch(`/books/${bookId}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books', userId] });
      queryClient.invalidateQueries({ queryKey: ['book', userId, bookId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats', userId] });
      toast.success('Book updated successfully!');
    },
    onError: () => {
      toast.error('Failed to update book');
    },
  });
}

export function useDeleteBook() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);

  return useMutation({
    mutationFn: async (bookId: string) => {
      await api.delete(`/books/${bookId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books', userId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats', userId] });
      toast.success('Book deleted successfully!');
    },
    onError: () => {
      toast.error('Failed to delete book');
    },
  });
}

export function useUpdateReadingProgress(bookId: string) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);

  return useMutation({
    mutationFn: async (pagesRead: number) => {
      const response = await api.post(`/books/${bookId}/progress`, { pagesRead });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['book', userId, bookId] });
      queryClient.invalidateQueries({ queryKey: ['books', userId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats', userId] });
      toast.success('Progress updated!');
    },
  });
}

export function useUpdateRating(bookId: string) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);

  return useMutation({
    mutationFn: async (rating: number) => {
      const response = await api.patch(`/books/${bookId}`, { rating });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['book', userId, bookId] });
      queryClient.invalidateQueries({ queryKey: ['books', userId] });
      toast.success('Rating updated!');
    },
  });
}

export function useCreateNote(bookId: string) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);

  return useMutation({
    mutationFn: async (content: string) => {
      const response = await api.post(`/books/${bookId}/notes`, { content });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['book', userId, bookId] });
      toast.success('Note added!');
    },
  });
}

export function useDashboardStats() {
  const userId = useAuthStore((state) => state.user?.id);
  
  return useQuery({
    queryKey: ['dashboard-stats', userId],
    queryFn: async () => {
      const response = await api.get<DashboardStats>('/books/statistics');
      return response.data;
    },
    enabled: !!userId,
  });
}
