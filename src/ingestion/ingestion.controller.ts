import { Controller, Post, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { MeterReadingDto, VehicleReadingDto } from './dto/ingestion.dto';

@Controller('ingestion')
export class IngestionController {
    constructor(private readonly ingestionService: IngestionService) { }

    @Post('meter')
    @HttpCode(HttpStatus.BAD_REQUEST) // Default to 201 Created on success
    @UsePipes(new ValidationPipe({ transform: true }))
    async ingestMeter(@Body() dto: MeterReadingDto) {
        await this.ingestionService.processMeterReading(dto);
        return { status: 'received' };
    }

    @Post('vehicle')
    @HttpCode(HttpStatus.BAD_REQUEST)
    @UsePipes(new ValidationPipe({ transform: true }))
    async ingestVehicle(@Body() dto: VehicleReadingDto) {
        await this.ingestionService.processVehicleReading(dto);
        return { status: 'received' };
    }

    @Post('mapping')
    async createMapping(@Body() body: { vehicleId: string; meterId: string }) {
        await this.ingestionService.createMapping(body.vehicleId, body.meterId);
        return { status: 'mapped' };
    }
}
