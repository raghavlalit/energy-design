# High-Scale Energy Ingestion Engine

## Project Overview
This project implements a high-scale ingestion engine for Smart Meter and EV Fleet telemetry using **NestJS** and **PostgreSQL** (via **Prisma 7**). It features a "Hot" vs "Cold" storage strategy to optimize for both real-time status updates and historical analytics.

## Architecture

### Storage Strategy
- **Hot Storage (Operational Store)**:
  - `MeterCurrent` and `VehicleCurrent` tables.
  - Used for real-time status (latest SoC, voltage, etc.).
  - **Logic**: `Upsert` operation ensures only one record per device exists.

- **Cold Storage (Historical Store)**:
  - `MeterHistory` and `VehicleHistory` tables.
  - Used for audit trails and time-series analytics.
  - **Logic**: `Insert` (Append-only) operation. Indexed by `timestamp` and `deviceId`.

### Standardized Response Format
All API responses follow a unified structure:
```json
{
  "settings": {
    "success": 1, // 1 for success, 0 for failure
    "message": "Request successful"
  },
  "data": { ... } // Success data or empty array/object for errors
}
```

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- Docker & Docker Compose
- **Prisma 7**: Note that this project uses the `@prisma/adapter-pg` driver adapter for direct PostgreSQL connections.

### 2. Database Setup
```bash
# Start PostgreSQL container
docker-compose up -d

# Push Prisma Schema to Database
npx prisma db push
```

### 3. Run Application
```bash
# Install dependencies
npm install

# Start Dev Server (with watch mode)
npm run dev

# Alternative Dev Server (with nodemon)
npm run start:nodemon
```

## API Endpoints

### 1. Link Device
*   **Method**: `POST`
*   **URL**: `/ingestion/mapping`
*   **Body**:
    ```json
    {
      "vehicleId": "vehicle-001",
      "meterId": "meter-001"
    }
    ```

### 2. Ingest Meter Data
*   **Method**: `POST`
*   **URL**: `/ingestion/meter`
*   **Body**:
    ```json
    {
      "meterId": "meter-001",
      "kwhConsumedAc": 15.5,
      "voltage": 240.2,
      "timestamp": "2026-02-09T13:00:00Z"
    }
    ```

### 3. Ingest Vehicle Data
*   **Method**: `POST`
*   **URL**: `/ingestion/vehicle`
*   **Body**:
    ```json
    {
      "vehicleId": "vehicle-001",
      "soc": 78.5,
      "kwhDeliveredDc": 35.2,
      "batteryTemp": 42.1,
      "timestamp": "2026-02-09T13:00:00Z"
    }
    ```

### 4. Get Analytics
*   **Method**: `GET`
*   **URL**: `/v1/analytics/performance/vehicle-001`
*   **Note**: Filters data from the last 24 hours (Current debug setting: 10 years).

## Troubleshooting
- **Missing Scripts**: Use `npm run dev` for development.
- **Database Connection**: Ensure `DATABASE_URL` in `.env` is correct. The project uses `dotenv` to load environment variables explicitly in `PrismaService`.
