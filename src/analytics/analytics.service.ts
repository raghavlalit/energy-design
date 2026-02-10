import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
    private readonly logger = new Logger(AnalyticsService.name);
    constructor(private prisma: PrismaService) { }

    async getVehiclePerformance(vehicleId: string) {
        console.log({ vehicleId });
        // Relaxed window for debugging: 10 years instead of 24 hours
        const timeWindow = new Date(Date.now() - 10 * 365 * 24 * 60 * 60 * 1000);

        this.logger.log(`Querying performance for vehicle: ${vehicleId} since ${timeWindow.toISOString()}`);

        const vehicleStats = await this.prisma.vehicleHistory.aggregate({
            _sum: {
                kwhDeliveredDc: true,
            },
            _avg: {
                batteryTemp: true,
            },
            where: {
                vehicleId: vehicleId,
                timestamp: {
                    gte: timeWindow,
                },
            },
        });
        console.log({ vehicleStats });
        if (!vehicleStats._sum.kwhDeliveredDc) {
            throw new NotFoundException(`No data found for vehicle ${vehicleId} in the last 24 hours`);
        }

        // 2. Find Linked Meter
        const mapping = await this.prisma.deviceMapping.findUnique({
            where: { vehicleId },
        });

        let meterStats = { _sum: { kwhConsumedAc: 0 } };

        if (mapping) {
            // 3. Get Meter Stats
            const mStats = await this.prisma.meterHistory.aggregate({
                _sum: {
                    kwhConsumedAc: true,
                },
                where: {
                    meterId: mapping.meterId,
                    timestamp: {
                        gte: timeWindow,
                    },
                },
            });
            if (mStats._sum.kwhConsumedAc) {
                meterStats = mStats as any;
            }
        }

        const totalDc = vehicleStats._sum.kwhDeliveredDc || 0;
        const totalAc = meterStats._sum.kwhConsumedAc || 0;
        const efficiency = totalAc > 0 ? totalDc / totalAc : 0;

        return {
            vehicleId,
            period: '24h',
            totalEnergyConsumedAc: totalAc,
            totalEnergyDeliveredDc: totalDc,
            efficiencyRatio: parseFloat(efficiency.toFixed(4)),
            averageBatteryTemp: parseFloat((vehicleStats._avg.batteryTemp || 0).toFixed(2)),
        };
    }
}
