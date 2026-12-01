import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateEquipmentDto, UpdateEquipmentDto } from './equipment.dto.js';
import { Equipment } from './equipment.entity.js';
import { EquipmentService } from './equipment.service.js';

@Controller('restaurants/:restaurantId/equipment')
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Post()
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Body() dto: CreateEquipmentDto,
  ): Promise<Equipment> {
    return this.equipmentService.create(restaurantId, dto);
  }

  @Get()
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
  ): Promise<Equipment[]> {
    return this.equipmentService.findAll(restaurantId);
  }

  @Get(':id')
  findOne(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Equipment> {
    return this.equipmentService.findOne(restaurantId, id);
  }

  @Patch(':id')
  update(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEquipmentDto,
  ): Promise<Equipment> {
    return this.equipmentService.update(restaurantId, id, dto);
  }

  @Delete(':id')
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.equipmentService.remove(restaurantId, id);
  }
}
