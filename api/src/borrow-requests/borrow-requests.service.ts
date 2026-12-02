import { Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const bookIds = [...new Set(dto.bookIds?.length ? dto.bookIds : dto.bookId ? [dto.bookId] : [])];
    if (!bookIds.length) return [];

    const books = await this.prisma.book.findMany({
      where: { id: { in: bookIds } },
      select: { id: true },
    });
    if (books.length !== bookIds.length) {
      throw new NotFoundException('One or more selected books could not be found');
    }

    const requests = await this.prisma.$transaction(
      bookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
          },
          include: { book: true, user: { select: { id: true, email: true } } },
        }),
      ),
    );
    return requests.length === 1 ? requests[0] : requests;
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: { book: true, user: { select: { id: true, email: true, role: true } } },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Borrow request not found');

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : dto.status === BorrowStatus.APPROVED && !existing.dueDate
        ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        : existing.dueDate;
    const returnedAt =
      dto.status === BorrowStatus.RETURNED
        ? dto.returnedAt ? new Date(dto.returnedAt) : new Date()
        : dto.returnedAt ? new Date(dto.returnedAt) : existing.returnedAt;

    let fineAmount = dto.fineAmount ?? existing.fineAmount;
    if (dto.status === BorrowStatus.RETURNED) {
      fineAmount =
        dto.fineAmount ??
        (dueDate && returnedAt
          ? calculateFine(dueDate, returnedAt, 1)
          : 0);
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        dueDate,
        returnedAt,
        fineAmount,
      },
      include: { book: true, user: { select: { id: true, email: true } } },
    });
  }
}
