export enum BookStatus {
  READING = 'READING',
  COMPLETED = 'COMPLETED',
  WANT_TO_READ = 'WANT_TO_READ',
}

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Genre {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Book {
  id: string;
  userId: string;
  title: string;
  author: string;
  isbn?: string | null;
  genre?: Genre | null;
  genreId?: string | null;
  description?: string | null;
  coverImageUrl?: string | null;
  coverImage?: string | null; // Alias for compatibility
  pdfFile?: string | null; // Path to uploaded PDF
  totalPages: number | null;
  status: BookStatus;
  rating?: number | null; // Inline rating (1-5)
  publishedDate?: string | null;
  publisher?: string | null;
  language?: string | null;
  createdAt: string;
  updatedAt: string;
  progress?: ReadingProgress[]; // Array of progress entries
  notes?: Note[];
}

export interface ReadingProgress {
  id: string;
  bookId: string;
  pagesRead: number;
  progressDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  bookId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalBooks: number;
  booksReading: number;
  booksCompleted: number;
  booksWantToRead: number;
  totalPagesRead: number;
  readingStreak: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
