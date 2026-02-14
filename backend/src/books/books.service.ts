import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { QueryBooksDto } from './dto/query-books.dto';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createBookDto: CreateBookDto) {
    return this.prisma.book.create({
      data: {
        ...createBookDto,
        userId,
      },
      include: {
        genre: true,
        progress: true,
        notes: true,
      },
    });
  }

  async findAll(userId: string, query: QueryBooksDto) {
    const { search, status, genreId, sortBy, sortOrder, page, limit } = query;

    const skip = (page - 1) * limit;

    const where: any = {
      userId,
    };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
        { isbn: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (genreId) {
      where.genreId = genreId;
    }

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        include: {
          genre: true,
          progress: {
            orderBy: { progressDate: 'desc' },
            take: 1,
          },
          notes: {
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(userId: string, id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true,
        progress: {
          orderBy: { progressDate: 'desc' },
        },
        notes: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    if (book.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return book;
  }

  async update(userId: string, id: string, updateBookDto: UpdateBookDto) {
    await this.findOne(userId, id); // Check ownership

    return this.prisma.book.update({
      where: { id },
      data: updateBookDto,
      include: {
        genre: true,
        progress: true,
        notes: true,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id); // Check ownership

    await this.prisma.book.delete({
      where: { id },
    });

    return { message: 'Book deleted successfully' };
  }

  async updateProgress(
    userId: string,
    bookId: string,
    updateProgressDto: UpdateProgressDto,
  ) {
    const book = await this.findOne(userId, bookId);

    return this.prisma.readingProgress.create({
      data: {
        bookId,
        pagesRead: updateProgressDto.pagesRead,
      },
    });
  }

  async getProgress(userId: string, bookId: string) {
    await this.findOne(userId, bookId); // Check ownership

    return this.prisma.readingProgress.findMany({
      where: { bookId },
      orderBy: { progressDate: 'desc' },
    });
  }

  async addNote(userId: string, bookId: string, createNoteDto: CreateNoteDto) {
    await this.findOne(userId, bookId); // Check ownership

    return this.prisma.note.create({
      data: {
        ...createNoteDto,
        bookId,
      },
    });
  }

  async getNotes(userId: string, bookId: string) {
    await this.findOne(userId, bookId); // Check ownership

    return this.prisma.note.findMany({
      where: { bookId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteNote(userId: string, bookId: string, noteId: string) {
    await this.findOne(userId, bookId); // Check ownership

    const note = await this.prisma.note.findUnique({
      where: { id: noteId },
    });

    if (!note || note.bookId !== bookId) {
      throw new NotFoundException('Note not found');
    }

    await this.prisma.note.delete({
      where: { id: noteId },
    });

    return { message: 'Note deleted successfully' };
  }

  async getStatistics(userId: string) {
    const [
      totalBooks,
      readingBooks,
      completedBooks,
      wantToReadBooks,
      totalPages,
      pagesRead,
    ] = await Promise.all([
      this.prisma.book.count({ where: { userId } }),
      this.prisma.book.count({
        where: { userId, status: 'READING' },
      }),
      this.prisma.book.count({
        where: { userId, status: 'COMPLETED' },
      }),
      this.prisma.book.count({
        where: { userId, status: 'WANT_TO_READ' },
      }),
      this.prisma.book.aggregate({
        where: { userId },
        _sum: { totalPages: true },
      }),
      this.prisma.readingProgress.aggregate({
        where: { book: { userId } },
        _sum: { pagesRead: true },
      }),
    ]);

    // Get reading activity for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const readingActivity = await this.prisma.readingProgress.groupBy({
      by: ['progressDate'],
      where: {
        book: { userId },
        progressDate: { gte: thirtyDaysAgo },
      },
      _sum: {
        pagesRead: true,
      },
      orderBy: {
        progressDate: 'asc',
      },
    });

    // Get top genres
    const topGenres = await this.prisma.book.groupBy({
      by: ['genreId'],
      where: {
        userId,
        genreId: { not: null },
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 5,
    });

    const genresWithNames = await Promise.all(
      topGenres.map(async (genre) => {
        const genreData = await this.prisma.genre.findUnique({
          where: { id: genre.genreId },
        });
        return {
          genre: genreData?.name || 'Unknown',
          count: genre._count.id,
        };
      }),
    );

    return {
      totalBooks,
      readingBooks,
      completedBooks,
      wantToReadBooks,
      totalPages: totalPages._sum.totalPages || 0,
      pagesRead: pagesRead._sum.pagesRead || 0,
      readingActivity: readingActivity.map((activity) => ({
        date: activity.progressDate,
        pages: activity._sum.pagesRead || 0,
      })),
      topGenres: genresWithNames,
    };
  }
}
