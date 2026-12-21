import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { CreatePaymentEventDto } from './dto/create-payment-event.dto';
import { PaymentEvent } from './entities/payment-event.entity';
import { EventsService } from './events.service';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  async create(
    @Body() dto: CreatePaymentEventDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaymentEvent> {
    const result = await this.eventsService.create(dto);
    response.status(result.created ? HttpStatus.CREATED : HttpStatus.OK);
    return result.event;
  }

  @Get(':eventId')
  getByEventId(@Param('eventId') eventId: string): Promise<PaymentEvent> {
    return this.eventsService.getByEventId(eventId);
  }
}
