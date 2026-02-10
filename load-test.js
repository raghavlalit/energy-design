const axios = require('axios');

const API_URL = 'http://localhost:3000';
const VEHICLE_COUNT = 5;
const ITERATIONS = 10;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function run() {
    console.log('Starting Load Test...');

    // 1. Create Mappings
    for (let i = 1; i <= VEHICLE_COUNT; i++) {
        const vehicleId = `v-${i}`;
        const meterId = `m-${i}`;
        try {
            await axios.post(`${API_URL}/ingestion/mapping`, { vehicleId, meterId });
            console.log(`Mapped ${vehicleId} <-> ${meterId}`);
        } catch (e) {
            console.log(`Mapping exists or failed for ${vehicleId}`);
        }
    }

    // 2. Send Telemetry
    for (let i = 0; i < ITERATIONS; i++) {
        console.log(`Iteration ${i + 1}/${ITERATIONS}`);
        const timestamp = new Date().toISOString();

        for (let v = 1; v <= VEHICLE_COUNT; v++) {
            const vehicleId = `v-${v}`;
            const meterId = `m-${v}`;

            // Simulate efficiency loss (AC > DC)
            const voltage = 230 + Math.random() * 5;
            const current = 10 + Math.random() * 2;
            const kwhConsumedAc = (voltage * current * 1) / 1000; // 1 min (approx) matches heartbeat
            const efficiency = 0.9 - Math.random() * 0.05; // 85-90% efficiency
            const kwhDeliveredDc = kwhConsumedAc * efficiency;
            const soc = 50 + i; // Increasing SoC
            const batteryTemp = 30 + Math.random() * 5;

            // Send Meter Data
            axios.post(`${API_URL}/ingestion/meter`, {
                meterId,
                kwhConsumedAc,
                voltage,
                timestamp,
            }).catch(e => console.error(`Meter error: ${e.message}`));

            // Send Vehicle Data
            axios.post(`${API_URL}/ingestion/vehicle`, {
                vehicleId,
                soc,
                kwhDeliveredDc,
                batteryTemp,
                timestamp,
            }).catch(e => console.error(`Vehicle error: ${e.message}`));
        }

        await delay(1000); // Wait 1 sec between batches (simulating 1 min in real life?)
    } // actually real life is 1 min heartbeat, but for load test we speed up.

    console.log('Load Test Complete.');
}

run();
