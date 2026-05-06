import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';

@Injectable()
export class MenuItemsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * List all available menu items.
   * Optionally filter by restaurantId or category.
   */
  findAll(restaurantId?: string, category?: string) {
    return this.prisma.menuItem.findMany({
      where: {
        isAvailable: true,
        ...(restaurantId && { restaurantId }),
        ...(category && {
          category: { equals: category, mode: 'insensitive' },
        }),
      },
      include: {
        restaurant: { select: { id: true, name: true } },
      },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  /** Get a single menu item by ID */
  async findOne(id: string) {
    const item = await this.prisma.menuItem.findUnique({
      where: { id },
      include: {
        restaurant: { select: { id: true, name: true, address: true } },
      },
    });

    if (!item) {
      throw new NotFoundException(`Menu item with id "${id}" not found`);
    }

    return item;
  }

  create(dto: CreateMenuItemDto) {
    const { price, ...rest } = dto;
    return this.prisma.menuItem.create({
      data: { ...rest, price },
    });
  }

  async update(id: string, dto: UpdateMenuItemDto) {
    await this.findOne(id);
    const { price, ...rest } = dto;
    return this.prisma.menuItem.update({
      where: { id },
      data: { ...rest, ...(price !== undefined && { price }) },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.menuItem.delete({ where: { id } });
  }
}
