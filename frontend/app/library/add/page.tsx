'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AppLayout } from '@/components/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCreateBook, CreateBookData } from '@/hooks/use-books';
import { BookStatus } from '@/types';
import { ArrowLeft, Search, Upload, FileText, X } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';
import { toast } from 'sonner';

const bookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  isbn: z.string().optional(),
  genre: z.string().optional(),
  description: z.string().optional(),
  coverImageUrl: z.string().optional(),
  totalPages: z.coerce.number().optional(),
  status: z.nativeEnum(BookStatus),
});

type BookFormData = z.infer<typeof bookSchema>;

export default function AddBookPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const createBook = useCreateBook();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BookFormData>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      status: BookStatus.WANT_TO_READ,
    },
  });

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Please select a PDF file');
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        toast.error('PDF file must be less than 50MB');
        return;
      }
      setPdfFile(file);
    }
  };

  const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB');
        return;
      }
      setCoverImage(file);
    }
  };

  const handleGoogleBooksSearch = async () => {
    const query = searchQuery.trim();
    if (!query) {
      toast.error('Please enter a title or ISBN to search.');
      return;
    }

    try {
      setIsSearching(true);
      setSearchResults([]);

      const response = await api.get('/google-books/search', {
        params: { q: query },
      });

      const books = response.data?.books || [];
      if (!books.length) {
        toast.info('No books found for that search. Try a different title or ISBN.');
      }
      setSearchResults(books);
    } catch (error: any) {
      console.error('Google Books search error:', error?.response?.data || error);
      toast.error(error?.response?.data?.message || 'Failed to search Google Books');
    } finally {
      setIsSearching(false);
    }
  };

  const applyGoogleBookToForm = (book: any) => {
    setValue('title', book.title || '');
    setValue('author', book.author || '');
    setValue('isbn', book.isbn || '');
    setValue('genre', (book.categories && book.categories.join(', ')) || '');
    setValue('description', book.description || '');
    setValue('coverImageUrl', book.coverImageUrl || '');
    if (book.totalPages) {
      setValue('totalPages', Number(book.totalPages));
    }
    toast.success('Book details filled from Google Books');
  };

  const onSubmit = async (data: BookFormData) => {
    setUploading(true);
    try {
      let pdfUrl = '';
      let coverUrl = data.coverImageUrl || '';

      // Upload PDF if selected
      if (pdfFile) {
        const pdfFormData = new FormData();
        pdfFormData.append('file', pdfFile);
        const pdfResponse = await api.post('/upload/pdf', pdfFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        pdfUrl = pdfResponse.data.url;
      }

      // Upload cover image if selected
      if (coverImage) {
        const imageFormData = new FormData();
        imageFormData.append('file', coverImage);
        const imageResponse = await api.post('/upload/image', imageFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        coverUrl = imageResponse.data.url;
      }

      // Prepare book data - only send fields with values
      const bookData: Partial<CreateBookData> = {
        title: data.title,
        author: data.author,
        status: data.status,
      };

      // Add optional fields only if they have values
      if (data.isbn?.trim()) bookData.isbn = data.isbn;
      if (data.description?.trim()) bookData.description = data.description;
      if (data.totalPages && data.totalPages > 0) bookData.totalPages = Number(data.totalPages);
      if (coverUrl) bookData.coverImageUrl = coverUrl;
      if (pdfUrl) bookData.pdfFile = pdfUrl;

      console.log('Submitting book data:', bookData);

      // Create book with uploaded files
      createBook.mutate(bookData as CreateBookData, {
        onSuccess: () => {
          toast.success('Book added successfully!');
          router.push('/library');
        },
        onError: (error: any) => {
          console.error('Create book error:', error.response?.data);
        },
      });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to upload files');
    } finally {
      setUploading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/library">
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Add New Book</h1>
            <p className="text-muted-foreground mt-1">Add a book to your library</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Search Book (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by ISBN or title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" type="button" onClick={handleGoogleBooksSearch} disabled={isSearching}>
                {isSearching ? 'Searching...' : 'Search Google Books'}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Search will auto-fill book details from Google Books API
            </p>

            {searchResults.length > 0 && (
              <div className="mt-4 space-y-3 max-h-72 overflow-y-auto border-t pt-4">
                <p className="text-xs text-muted-foreground">
                  Select a result to fill the form with its details.
                </p>
                {searchResults.map((book: any) => (
                  <div
                    key={book.googleBooksId || `${book.title}-${book.isbn}`}
                    className="flex items-start justify-between gap-3 rounded-lg border p-3 hover:bg-accent cursor-pointer"
                    onClick={() => applyGoogleBookToForm(book)}
                  >
                    <div className="space-y-1 text-sm">
                      <p className="font-medium">{book.title}</p>
                      {book.author && (
                        <p className="text-xs text-muted-foreground">by {book.author}</p>
                      )}
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {book.description || 'No description available.'}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-1 text-[11px] text-muted-foreground">
                        {book.isbn && <span>ISBN: {book.isbn}</span>}
                        {book.publishedDate && <span>· {book.publishedDate}</span>}
                        {book.publisher && <span>· {book.publisher}</span>}
                      </div>
                    </div>
                    <Button size="sm" variant="outline" type="button">
                      Use
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upload Book Files</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="pdfFile">PDF Book File</Label>
              <div className="mt-2">
                <label
                  htmlFor="pdfFile"
                  className="flex items-center justify-center w-full h-32 px-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent transition-colors"
                >
                  {pdfFile ? (
                    <div className="flex items-center gap-3">
                      <FileText className="w-8 h-8 text-primary" />
                      <div className="text-left">
                        <p className="text-sm font-medium">{pdfFile.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.preventDefault();
                          setPdfFile(null);
                        }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Click to upload PDF (Max 50MB)
                      </p>
                    </div>
                  )}
                  <input
                    id="pdfFile"
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={handlePdfChange}
                  />
                </label>
              </div>
            </div>

            <div>
              <Label htmlFor="coverImage">Cover Image (Optional)</Label>
              <div className="mt-2">
                <label
                  htmlFor="coverImage"
                  className="flex items-center justify-center w-full h-32 px-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent transition-colors"
                >
                  {coverImage ? (
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-20 relative bg-muted rounded overflow-hidden">
                        <img
                          src={URL.createObjectURL(coverImage)}
                          alt="Cover preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium">{coverImage.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(coverImage.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.preventDefault();
                          setCoverImage(null);
                        }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Click to upload cover image (Max 5MB)
                      </p>
                    </div>
                  )}
                  <input
                    id="coverImage"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    className="hidden"
                    onChange={handleCoverImageChange}
                  />
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Book Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Title <span className="text-destructive">*</span>
                  </Label>
                  <Input id="title" {...register('title')} />
                  {errors.title && (
                    <p className="text-sm text-destructive">{errors.title.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="author">
                    Author <span className="text-destructive">*</span>
                  </Label>
                  <Input id="author" {...register('author')} />
                  {errors.author && (
                    <p className="text-sm text-destructive">{errors.author.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="isbn">ISBN</Label>
                  <Input id="isbn" {...register('isbn')} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="genre">Genre</Label>
                  <Input id="genre" {...register('genre')} />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="totalPages">Total Pages</Label>
                  <Input id="totalPages" type="number" {...register('totalPages')} />
                  {errors.totalPages && (
                    <p className="text-sm text-destructive">{errors.totalPages.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { value: BookStatus.WANT_TO_READ, label: 'Want to Read' },
                      { value: BookStatus.READING, label: 'Reading' },
                      { value: BookStatus.COMPLETED, label: 'Completed' },
                    ].map((option) => {
                      const currentStatus = watch('status');
                      const isActive = currentStatus === option.value;
                      return (
                        <Button
                          key={option.value}
                          type="button"
                          size="sm"
                          variant={isActive ? 'default' : 'outline'}
                          className="rounded-full text-xs px-3 py-1"
                          onClick={() => setValue('status', option.value)}
                        >
                          {option.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="coverImageUrl">Cover Image URL (or upload above)</Label>
                <Input id="coverImageUrl" {...register('coverImageUrl')} placeholder="https://..." />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" rows={4} {...register('description')} />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={createBook.isPending || uploading}>
                  {uploading ? 'Uploading...' : createBook.isPending ? 'Adding...' : 'Add Book'}
                </Button>
                <Link href="/library">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
