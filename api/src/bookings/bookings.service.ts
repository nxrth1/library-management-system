import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

function toDate(date: string, time: string): Date {
  if (time.includes('T')) return new Date(time);
  return new Date(`${date}T${time.length === 5 ? `${time}:00` : time}Z`);
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (!dto.spaceId && !dto.space) {
      throw new NotFoundException('A space must be selected');
    }

    const startTime = toDate(dto.date, dto.startTime);
    const endTime = toDate(dto.date, dto.endTime);
    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
      throw new ConflictException('Invalid booking date or time');
    }
    if (endTime <= startTime) {
      throw new ConflictException('End time must be after start time');
    }

    let space;
    if (dto.spaceId) {
      space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    } else {
      space = await this.prisma.space.upsert({
        where: { name: dto.space as string },
        update: {},
        create: { name: dto.space as string },
      });
    }
    if (!space) throw new NotFoundException('Space not found');

    const bookingDate = new Date(`${dto.date}T00:00:00Z`);
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: space.id,
        date: bookingDate,
        status: { not: BookingStatus.CANCELLED },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });
    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: space.id,
        date: bookingDate,
        startTime,
        endTime,
        status: BookingStatus.PENDING,
      },
      include: {
        space: true,
        user: { select: { id: true, email: true } },
      },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, email: true, role: true } },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }
}
