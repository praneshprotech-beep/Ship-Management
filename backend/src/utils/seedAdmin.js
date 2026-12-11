import { User } from '../models/User.js';
import { Container } from '../models/Container.js';
import { env } from '../config/env.js';

export async function ensureSeedData() {
  const existingAdmin = await User.findOne({ email: env.adminEmail });
  if (!existingAdmin) {
    await User.create({
      fullName: env.adminName,
      email: env.adminEmail,
      phone: '+1-800-555-0199',
      companyName: 'CargoFlow Global Logistics',
      address: '100 Maritime Way, Port Newark, NJ',
      passwordHash: env.adminPassword,
      role: 'ADMIN',
      status: 'Active',
    });
    console.log(`[Seed] Admin created: ${env.adminEmail}`);
  }

  const containerCount = await Container.countDocuments();
  if (containerCount === 0) {
    await Container.insertMany([
      {
        containerNumber: 'MSKU9012451',
        containerType: 'Standard',
        containerSize: '20 Feet',
        capacity: '28,200 kg / 33.2 m³',
        currentLocation: 'Port of Los Angeles, USA',
        condition: 'New',
        status: 'Available',
        baseRatePerDay: 140,
        description: 'Dry cargo 20ft standard ISO container suitable for general freight.',
      },
      {
        containerNumber: 'MSKU9012452',
        containerType: 'High Cube',
        containerSize: '40 Feet High Cube',
        capacity: '28,560 kg / 76.4 m³',
        currentLocation: 'Port of Rotterdam, Netherlands',
        condition: 'Good',
        status: 'Available',
        baseRatePerDay: 220,
        description: 'Extra-height 40ft High Cube container for voluminous cargo.',
      },
      {
        containerNumber: 'CRGU4482109',
        containerType: 'Refrigerated',
        containerSize: '40 Feet',
        capacity: '29,500 kg / 59.3 m³',
        currentLocation: 'Port of Singapore, Singapore',
        condition: 'New',
        status: 'Available',
        baseRatePerDay: 340,
        description: 'Temperature-controlled reefer container (-30°C to +30°C) for perishables.',
      },
      {
        containerNumber: 'OTPU3310884',
        containerType: 'Open Top',
        containerSize: '20 Feet',
        capacity: '28,100 kg / 32.5 m³',
        currentLocation: 'Port of Hamburg, Germany',
        condition: 'Good',
        status: 'Available',
        baseRatePerDay: 190,
        description: 'Open-top container with removable tarpaulin for top-loaded machinery.',
      },
      {
        containerNumber: 'FLTU7721903',
        containerType: 'Flat Rack',
        containerSize: '40 Feet',
        capacity: '40,000 kg / Heavy Cargo',
        currentLocation: 'Port of Shanghai, China',
        condition: 'Good',
        status: 'Available',
        baseRatePerDay: 280,
        description: 'Heavy-duty flat rack for oversized industrial equipment and vehicles.',
      },
      {
        containerNumber: 'TNKU5590122',
        containerType: 'Tank Container',
        containerSize: '20 Feet',
        capacity: '26,000 Liters',
        currentLocation: 'Port of Jebel Ali, UAE',
        condition: 'New',
        status: 'Available',
        baseRatePerDay: 310,
        description: 'ISO stainless steel tank container for bulk liquids and food-grade cargo.',
      },
    ]);
    console.log('[Seed] Sample containers inserted');
  }
}
