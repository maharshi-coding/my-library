import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GoogleBooksService } from './google-books.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('google-books')
@UseGuards(JwtAuthGuard)
export class GoogleBooksController {
  constructor(private readonly googleBooksService: GoogleBooksService) {}

  @Get('search')
  async searchBooks(@Query('q') query: string) {
    if (!query) {
      return { books: [] };
    }
    return this.googleBooksService.searchBooks(query);
  }

  @Get('isbn')
  async getBookByIsbn(@Query('isbn') isbn: string) {
    if (!isbn) {
      return null;
    }
    return this.googleBooksService.getBookByIsbn(isbn);
  }
}
