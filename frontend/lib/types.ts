export enum BookStatus {
  READING = 'READING',
  COMPLETED = 'COMPLETED',
  WANT_TO_READ = 'WANT_TO_READ',
}

export interface Genre {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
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
  page: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  description: string | null;
  coverImageUrl: string | null;
  totalPages: number | null;
  status: BookStatus;
  rating: number | null;
  userId: string;
  genreId: string | null;
  googleBooksId: string | null;
  publishedDate: string | null;
  publisher: string | null;
  language: string | null;
  createdAt: string;
  updatedAt: string;
  genre: Genre | null;
  progress: ReadingProgress[];
  notes: Note[];
}

export interface Statistics {
  totalBooks: number;
  readingBooks: number;
  completedBooks: number;
  wantToReadBooks: number;
  totalPages: number;
  pagesRead: number;
  readingActivity: {
    date: string;
    pages: number;
  }[];
  topGenres: {
    genre: string;
    count: number;
  }[];
}
