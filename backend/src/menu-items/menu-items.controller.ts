import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { MenuItemsService } from './menu-items.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';

@ApiTags('Menu Items')
@Controller('menu-items')
export class MenuItemsController {
  constructor(private readonly service: MenuItemsService) {}

  // ── Public endpoints ──────────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: 'List all available menu items (filterable)' })
  @ApiQuery({
    name: 'restaurantId',
    required: false,
    description: 'Filter by restaurant UUID',
  })
  @ApiQuery({
    name: 'category',
    required: false,
    description: 'Filter by category name',
  })
  findAll(
    @Query('restaurantId') restaurantId?: string,
    @Query('category') category?: string,
  ) {
    return this.service.findAll(restaurantId, category);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single menu item by ID' })
  @ApiParam({ name: 'id', description: 'Menu item UUID' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // ── Protected endpoints (Supabase JWT required) ───────────────────────────

  @Post()
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth('supabase-jwt')
  @ApiOperation({ summary: 'Create a menu item (auth required)' })
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateMenuItemDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth('supabase-jwt')
  @ApiOperation({ summary: 'Update a menu item (auth required)' })
  update(@Param('id') id: string, @Body() dto: UpdateMenuItemDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth('supabase-jwt')
  @ApiOperation({ summary: 'Delete a menu item (auth required)' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
