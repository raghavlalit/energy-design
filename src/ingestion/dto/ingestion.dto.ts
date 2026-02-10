import { IsString, IsNumber, IsISO8601, IsNotEmpty } from 'class-validator';

export class MeterReadingDto {
    @IsNotEmpty()
    @IsString()
    meterId: string;

    @IsNotEmpty()
    @IsNumber()
    kwhConsumedAc: number;

    @IsNotEmpty()
    @IsNumber()
    voltage: number;

    @IsNotEmpty()
    @IsISO8601()
    timestamp: string;
}

export class VehicleReadingDto {
    @IsNotEmpty()
    @IsString()
    vehicleId: string;

    @IsNotEmpty()
    @IsNumber()
    soc: number;

    @IsNotEmpty()
    @IsNumber()
    kwhDeliveredDc: number;

    @IsNotEmpty()
    @IsNumber()
    batteryTemp: number;

    @IsNotEmpty()
    @IsISO8601() // Validates ISO 8601 date string
    timestamp: string;
}
