import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Toys',
  'Food & Beverages',
  'Beauty',
  'Automotive',
  'Music',
];

const ADJECTIVES = [
  'Premium', 'Classic', 'Modern', 'Eco',
  'Ultra', 'Pro', 'Lite', 'Compact',
  'Portable', 'Smart', 'Vintage', 'Organic',
  'Digital', 'Ergonomic', 'Wireless', 'Solar',
  'Waterproof', 'Stainless', 'Handcrafted', 'Recycled',
];

const NOUNS = [
  'Widget', 'Gadget', 'Device', 'Tool', 'Kit',
  'Set', 'Pack', 'Speaker', 'Sensor', 'Charger',
  'Organizer', 'Blender', 'Mat', 'Stand', 'Holder',
  'Lamp', 'Clock', 'Frame', 'Mirror', 'Cushion',
  'Rug', 'Vase', 'Basket', 'Board', 'Brush',
  'Mug', 'Bottle', 'Jar', 'Box', 'Bag',
];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomPrice(): number {
  return Math.round((Math.random() * 999 + 1) * 100) / 100;
}

function randomDate(): Date {
  const now = Date.now();
  const past = now - 365 * 24 * 60 * 60 * 1000;
  return new Date(past + Math.random() * (now - past));
}

interface ProductInput {
  name: string;
  category: string;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

function generateBatch(size: number): ProductInput[] {
  const batch: ProductInput[] = [];
  for (let i = 0; i < size; i++) {
    const date = randomDate();
    batch.push({
      name: `${randomItem(ADJECTIVES)} ${randomItem(NOUNS)}`,
      category: randomItem(CATEGORIES),
      price: randomPrice(),
      createdAt: date,
      updatedAt: date,
    });
  }
  return batch;
}

async function main() {
  const TOTAL = 200_000;
  const BATCH_SIZE = 2_000;
  const batches = TOTAL / BATCH_SIZE;

  console.log(`Seeding ${TOTAL.toLocaleString()} products in ${batches} batches of ${BATCH_SIZE}...`);
  console.log('');

  for (let i = 0; i < batches; i++) {
    const batch = generateBatch(BATCH_SIZE);
    await prisma.product.createMany({ data: batch, skipDuplicates: true });

    const inserted = (i + 1) * BATCH_SIZE;
    const pct = ((inserted / TOTAL) * 100).toFixed(1);
    console.log(`  ${inserted.toLocaleString()} / ${TOTAL.toLocaleString()} (${pct}%)`);
  }

  console.log('');
  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
