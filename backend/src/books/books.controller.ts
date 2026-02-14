import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('books')
@UseGuards(JwtAuthGuard)
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  create(@CurrentUser('id') userId: string, @Body() createBookDto: CreateBookDto) {
    return this.booksService.create(userId, createBookDto);
  }

  @Get()
  findAll(@CurrentUser('id') userId: string, @Query() query: QueryBooksDto) {
    return this.booksService.findAll(userId, query);
  }

  @Get('statistics')
  getStatistics(@CurrentUser('id') userId: string) {
    return this.booksService.getStatistics(userId);
  }

  @Get(':id')
  findOne(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.booksService.findOne(userId, id);
  }

  @Patch(':id')
  update(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() updateBookDto: UpdateBookDto,
  ) {
    return this.booksService.update(userId, id, updateBookDto);
  }

  @Delete(':id')
  remove(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.booksService.remove(userId, id);
  }

  @Post(':id/progress')
  updateProgress(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() updateProgressDto: UpdateProgressDto,
  ) {
    return this.booksService.updateProgress(userId, id, updateProgressDto);
  }

  @Get(':id/progress')
  getProgress(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.booksService.getProgress(userId, id);
  }

  @Post(':id/notes')
  addNote(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() createNoteDto: CreateNoteDto,
  ) {
    return this.booksService.addNote(userId, id, createNoteDto);
  }

  @Get(':id/notes')
  getNotes(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.booksService.getNotes(userId, id);
  }

  @Delete(':id/notes/:noteId')
  deleteNote(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Param('noteId') noteId: string,
  ) {
    return this.booksService.deleteNote(userId, id, noteId);
  }
}
