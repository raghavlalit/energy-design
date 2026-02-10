import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MeterReadingDto, VehicleReadingDto } from './dto/ingestion.dto';

@Injectable()
export class IngestionService {
    private readonly logger = new Logger(IngestionService.name);

    constructor(private prisma: PrismaService) { }

    async processMeterReading(data: MeterReadingDto) {
        const { meterId, kwhConsumedAc, voltage, timestamp } = data;
        const date = new Date(timestamp);

        // Transaction to ensure atomicity
        await this.prisma.$transaction([
            // 1. Hot Store: Upsert (Update or Insert)
            this.prisma.meterCurrent.upsert({
                where: { meterId },
                update: {
                    kwhConsumedAc,
                    voltage,
                    timestamp: date,
                },
                create: {
                    meterId,
                    kwhConsumedAc,
                    voltage,
                    timestamp: date,
                },
            }),
            // 2. Cold Store: Insert (Append Only)
            this.prisma.meterHistory.create({
                data: {
                    meterId,
                    kwhConsumedAc,
                    voltage,
                    timestamp: date,
                },
            }),
        ]);

        // Asynchronous logging to avoid blocking? 
        // Actually, simple logging is fine here.
        // this.logger.log(`Processed Meter Reading: ${meterId}`); // Verbose for high scale
    }

    async processVehicleReading(data: VehicleReadingDto) {
        const { vehicleId, soc, kwhDeliveredDc, batteryTemp, timestamp } = data;
        const date = new Date(timestamp);

        await this.prisma.$transaction([
            // 1. Hot Store: Upsert
            this.prisma.vehicleCurrent.upsert({
                where: { vehicleId },
                update: {
                    soc,
                    kwhDeliveredDc,
                    batteryTemp,
                    timestamp: date,
                },
                create: {
                    vehicleId,
                    soc,
                    kwhDeliveredDc,
                    batteryTemp,
                    timestamp: date,
                },
            }),
            // 2. Cold Store: Insert
            this.prisma.vehicleHistory.create({
                data: {
                    vehicleId,
                    soc,
                    kwhDeliveredDc,
                    batteryTemp,
                    timestamp: date,
                },
            }),
        ]);
    }

    async createMapping(vehicleId: string, meterId: string) {
        return this.prisma.deviceMapping.create({
            data: {
                vehicleId,
                meterId,
            },
        });
    }
}
