import { Injectable } from '@nestjs/common';

@Injectable()
export class GoogleBooksService {
  private readonly baseUrl = 'https://www.googleapis.com/books/v1/volumes';
  private readonly apiKey = process.env.GOOGLE_BOOKS_API_KEY;

  async searchBooks(query: string) {
    try {
      const url = `${this.baseUrl}?q=${encodeURIComponent(query)}${this.apiKey ? `&key=${this.apiKey}` : ''}`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.items) {
        return [];
      }

      return data.items.map((item: any) => this.formatBookData(item));
    } catch (error) {
      console.error('Google Books API error:', error);
      return [];
    }
  }

  async getBookByIsbn(isbn: string) {
    try {
      const url = `${this.baseUrl}?q=isbn:${isbn}${this.apiKey ? `&key=${this.apiKey}` : ''}`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.items || data.items.length === 0) {
        return null;
      }

      return this.formatBookData(data.items[0]);
    } catch (error) {
      console.error('Google Books API error:', error);
      return null;
    }
  }

  private formatBookData(item: any) {
    const volumeInfo = item.volumeInfo;
    
    return {
      title: volumeInfo.title,
      author: volumeInfo.authors?.join(', ') || 'Unknown Author',
      isbn: volumeInfo.industryIdentifiers?.find((id: any) => id.type === 'ISBN_13')?.identifier ||
            volumeInfo.industryIdentifiers?.find((id: any) => id.type === 'ISBN_10')?.identifier,
      description: volumeInfo.description,
      coverImage: volumeInfo.imageLinks?.thumbnail || volumeInfo.imageLinks?.smallThumbnail,
      totalPages: volumeInfo.pageCount,
      publishedYear: volumeInfo.publishedDate ? parseInt(volumeInfo.publishedDate.split('-')[0]) : null,
      language: volumeInfo.language,
      genres: volumeInfo.categories || [],
    };
  }
}
