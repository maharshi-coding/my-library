import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ExternalApiService {
  private readonly googleBooksApiUrl = 'https://www.googleapis.com/books/v1/volumes';

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {}

  async searchBooks(query: string) {
    try {
      const apiKey = this.configService.get<string>('GOOGLE_BOOKS_API_KEY');
      const params: any = { q: query };
      
      if (apiKey) {
        params.key = apiKey;
      }

      const response = await firstValueFrom(
        this.httpService.get(this.googleBooksApiUrl, { params }),
      );

      return this.formatGoogleBooksResponse(response.data);
    } catch (error) {
      console.error('Error searching books:', error.message);
      return { books: [], total: 0 };
    }
  }

  async searchByISBN(isbn: string) {
    try {
      const apiKey = this.configService.get<string>('GOOGLE_BOOKS_API_KEY');
      const params: any = { q: `isbn:${isbn}` };
      
      if (apiKey) {
        params.key = apiKey;
      }

      const response = await firstValueFrom(
        this.httpService.get(this.googleBooksApiUrl, { params }),
      );

      const formatted = this.formatGoogleBooksResponse(response.data);
      return formatted.books[0] || null;
    } catch (error) {
      console.error('Error searching by ISBN:', error.message);
      return null;
    }
  }

  private formatGoogleBooksResponse(data: any) {
    const items = data.items || [];
    const books = items.map((item: any) => {
      const volumeInfo = item.volumeInfo || {};
      const industryIdentifiers = volumeInfo.industryIdentifiers || [];
      const isbn = industryIdentifiers.find((id: any) => id.type === 'ISBN_13')?.identifier ||
                   industryIdentifiers.find((id: any) => id.type === 'ISBN_10')?.identifier ||
                   '';

      return {
        title: volumeInfo.title || '',
        author: volumeInfo.authors?.join(', ') || '',
        isbn,
        genre: volumeInfo.categories?.join(', ') || '',
        description: volumeInfo.description || '',
        coverImage: volumeInfo.imageLinks?.thumbnail || volumeInfo.imageLinks?.smallThumbnail || '',
        totalPages: volumeInfo.pageCount || 0,
        publishedDate: volumeInfo.publishedDate || '',
        publisher: volumeInfo.publisher || '',
      };
    });

    return {
      books,
      total: data.totalItems || 0,
    };
  }
}
