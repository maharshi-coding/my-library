import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  async create(name: string) {
    const existing = await this.prisma.genre.findUnique({
      where: { name },
    });

    if (existing) {
      throw new ConflictException('Genre already exists');
    }

    return this.prisma.genre.create({
      data: { name },
    });
  }

  async findAll() {
    return this.prisma.genre.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.genre.findUnique({
      where: { id },
    });
  }

  async update(id: string, name: string) {
    return this.prisma.genre.update({
      where: { id },
      data: { name },
    });
  }

  async remove(id: string) {
    await this.prisma.genre.delete({
      where: { id },
    });

    return { message: 'Genre deleted successfully' };
  }
}
