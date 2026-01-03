import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  Headers,
  UsePipes,
} from '@nestjs/common';
import { LeadsService } from './leads.service';
import { CreateLeadSchema } from './dto/create-lead.dto';
import type { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadSchema } from './dto/update-lead.dto';
import type { UpdateLeadDto } from './dto/update-lead.dto';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

@Controller('leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  // Endpoint for form submissions from ad campaigns
  @Post()
  @UsePipes(new ZodValidationPipe(CreateLeadSchema))
  create(
    @Body() createLeadDto: CreateLeadDto,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    return this.leadsService.create(createLeadDto, idempotencyKey);
  }

  @Post('bulk')
  createBulk(@Body() createLeadDtos: CreateLeadDto[]) {
    return this.leadsService.createBulk(createLeadDtos);
  }

  @Get()
  findAll() {
    return this.leadsService.findAll();
  }

  @Get('search')
  search(@Query('q') query: string) {
    if (!query) {
      return [];
    }
    return this.leadsService.search(query);
  }

  @Get('by-source')
  findBySource(@Query('source') source: string) {
    return this.leadsService.findBySource(source);
  }

  @Get('by-campaign')
  findByCampaign(@Query('campaign') campaign: string) {
    return this.leadsService.findByCampaign(campaign);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.leadsService.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new ZodValidationPipe(UpdateLeadSchema))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLeadDto: UpdateLeadDto,
  ) {
    return this.leadsService.update(id, updateLeadDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: string,
  ) {
    return this.leadsService.updateStatus(id, status);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.leadsService.remove(id);
  }
}
