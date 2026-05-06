import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Return all restaurants, with their menu item count */
  findAll() {
    return this.prisma.restaurant.findMany({
      include: {
        _count: { select: { menuItems: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  /** Return a single restaurant with its menu */
  async findOne(id: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id },
      include: {
        menuItems: {
          where: { isAvailable: true },
          orderBy: { category: 'asc' },
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant with id "${id}" not found`);
    }

    return restaurant;
  }

  create(dto: CreateRestaurantDto) {
    return this.prisma.restaurant.create({ data: dto });
  }

  async update(id: string, dto: UpdateRestaurantDto) {
    await this.findOne(id); // throws 404 if missing
    return this.prisma.restaurant.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.restaurant.delete({ where: { id } });
  }
}
