import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ExternalApiService } from './external-api.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('external')
@UseGuards(JwtAuthGuard)
export class ExternalApiController {
  constructor(private externalApiService: ExternalApiService) {}

  @Get('search')
  searchBooks(@Query('q') query: string) {
    if (!query) {
      return { books: [], total: 0 };
    }
    return this.externalApiService.searchBooks(query);
  }

  @Get('isbn')
  searchByISBN(@Query('isbn') isbn: string) {
    if (!isbn) {
      return null;
    }
    return this.externalApiService.searchByISBN(isbn);
  }
}
