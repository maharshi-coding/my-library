import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GoogleBooksService {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://www.googleapis.com/books/v1/volumes';

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('GOOGLE_BOOKS_API_KEY') || '';
  }

  async searchBooks(query: string) {
    try {
      const url = new URL(this.baseUrl);
      url.searchParams.append('q', query);
      if (this.apiKey) {
        url.searchParams.append('key', this.apiKey);
      }
      url.searchParams.append('maxResults', '20');

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new HttpException(
          'Failed to fetch from Google Books API',
          HttpStatus.BAD_GATEWAY,
        );
      }

      const data = await response.json();

      return {
        books: (data.items || []).map((item: any) => ({
          googleBooksId: item.id,
          title: item.volumeInfo.title,
          author: item.volumeInfo.authors?.join(', ') || 'Unknown',
          isbn:
            item.volumeInfo.industryIdentifiers?.find(
              (id: any) => id.type === 'ISBN_13',
            )?.identifier ||
            item.volumeInfo.industryIdentifiers?.find(
              (id: any) => id.type === 'ISBN_10',
            )?.identifier ||
            null,
          description: item.volumeInfo.description || null,
          coverImageUrl:
            item.volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:') ||
            null,
          totalPages: item.volumeInfo.pageCount || null,
          publishedDate: item.volumeInfo.publishedDate || null,
          publisher: item.volumeInfo.publisher || null,
          language: item.volumeInfo.language || null,
          categories: item.volumeInfo.categories || [],
        })),
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error searching books',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getBookByIsbn(isbn: string) {
    try {
      const url = new URL(this.baseUrl);
      url.searchParams.append('q', `isbn:${isbn}`);
      if (this.apiKey) {
        url.searchParams.append('key', this.apiKey);
      }

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new HttpException(
          'Failed to fetch from Google Books API',
          HttpStatus.BAD_GATEWAY,
        );
      }

      const data = await response.json();

      if (!data.items || data.items.length === 0) {
        return null;
      }

      const item = data.items[0];

      return {
        googleBooksId: item.id,
        title: item.volumeInfo.title,
        author: item.volumeInfo.authors?.join(', ') || 'Unknown',
        isbn:
          item.volumeInfo.industryIdentifiers?.find(
            (id: any) => id.type === 'ISBN_13',
          )?.identifier ||
          item.volumeInfo.industryIdentifiers?.find(
            (id: any) => id.type === 'ISBN_10',
          )?.identifier ||
          null,
        description: item.volumeInfo.description || null,
        coverImageUrl:
          item.volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:') ||
          null,
        totalPages: item.volumeInfo.pageCount || null,
        publishedDate: item.volumeInfo.publishedDate || null,
        publisher: item.volumeInfo.publisher || null,
        language: item.volumeInfo.language || null,
        categories: item.volumeInfo.categories || [],
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'Error fetching book by ISBN',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
