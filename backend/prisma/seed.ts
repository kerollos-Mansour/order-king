/**
 * Prisma Seed Script – OrderKing Food Delivery Platform
 *
 * Seeds realistic restaurant and menu item data.
 * Run with:  npx ts-node prisma/seed.ts
 * Or add to package.json "prisma.seed" and run: npx prisma db seed
 */

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Client } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = `${process.env.DATABASE_URL}`;
const client = new Client({ 
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});
let prisma: PrismaClient;

async function main() {
  await client.connect();
  const adapter = new PrismaPg(client);
  prisma = new PrismaClient({ adapter });

  console.log('🌱 Seeding OrderKing database…');

  // ── Clear existing data ────────────────────────────────────────────────────
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.restaurant.deleteMany();
  console.log('  ✓ Cleared existing data');

  // ── Restaurants ────────────────────────────────────────────────────────────
  const burgerPalace = await prisma.restaurant.create({
    data: {
      name: 'Burger Palace',
      description: 'Handcrafted gourmet burgers made with 100% premium beef.',
      address: 'Kärntner Straße 12, 1010 Vienna, Austria',
      imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
      cuisineType: 'American',
      rating: 4.7,
      isOpen: true,
    },
  });

  const pizzaArte = await prisma.restaurant.create({
    data: {
      name: 'Pizza Arte',
      description: 'Authentic Neapolitan pizzas fired in a wood-burning oven.',
      address: 'Mariahilfer Straße 55, 1060 Vienna, Austria',
      imageUrl: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=800',
      cuisineType: 'Italian',
      rating: 4.8,
      isOpen: true,
    },
  });

  const sushiZen = await prisma.restaurant.create({
    data: {
      name: 'Sushi Zen',
      description: 'Premium Japanese sushi and sashimi prepared by master chefs.',
      address: 'Ringstraße 8, 1010 Vienna, Austria',
      imageUrl: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
      cuisineType: 'Japanese',
      rating: 4.9,
      isOpen: true,
    },
  });

  const spiceGarden = await prisma.restaurant.create({
    data: {
      name: 'Spice Garden',
      description: 'Vibrant Indian curries and tandoor specialties.',
      address: 'Favoritenstraße 22, 1040 Vienna, Austria',
      imageUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800',
      cuisineType: 'Indian',
      rating: 4.6,
      isOpen: true,
    },
  });

  console.log('  ✓ Created 4 restaurants');

  // ── Burger Palace Menu ─────────────────────────────────────────────────────
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: burgerPalace.id,
        name: 'Classic Cheeseburger',
        description: 'Beef patty, cheddar, lettuce, tomato, pickles, special sauce.',
        price: 9.99,
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
        category: 'Burgers',
        isAvailable: true,
      },
      {
        restaurantId: burgerPalace.id,
        name: 'BBQ Bacon Burger',
        description: 'Double smoked beef, crispy bacon, BBQ sauce, caramelised onions.',
        price: 12.99,
        imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400',
        category: 'Burgers',
        isAvailable: true,
      },
      {
        restaurantId: burgerPalace.id,
        name: 'Veggie Burger',
        description: 'Black bean patty, avocado, sprouts, chipotle mayo.',
        price: 10.49,
        imageUrl: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400',
        category: 'Burgers',
        isAvailable: true,
      },
      {
        restaurantId: burgerPalace.id,
        name: 'Truffle Fries',
        description: 'Crispy fries tossed in truffle oil and parmesan.',
        price: 5.99,
        imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400',
        category: 'Sides',
        isAvailable: true,
      },
      {
        restaurantId: burgerPalace.id,
        name: 'Chocolate Milkshake',
        description: 'Thick, creamy chocolate milkshake with whipped cream.',
        price: 4.99,
        imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400',
        category: 'Drinks',
        isAvailable: true,
      },
    ],
  });

  // ── Pizza Arte Menu ────────────────────────────────────────────────────────
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: pizzaArte.id,
        name: 'Margherita',
        description: 'San Marzano tomato, buffalo mozzarella, fresh basil, EVOO.',
        price: 11.00,
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
        category: 'Pizzas',
        isAvailable: true,
      },
      {
        restaurantId: pizzaArte.id,
        name: 'Quattro Stagioni',
        description: 'Artichokes, olives, mushrooms, prosciutto — four seasons in one pizza.',
        price: 14.50,
        imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
        category: 'Pizzas',
        isAvailable: true,
      },
      {
        restaurantId: pizzaArte.id,
        name: 'Prosciutto e Rucola',
        description: 'Prosciutto di Parma, rocket, shaved parmesan, cherry tomatoes.',
        price: 15.99,
        imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
        category: 'Pizzas',
        isAvailable: true,
      },
      {
        restaurantId: pizzaArte.id,
        name: 'Tiramisu',
        description: 'Classic Italian tiramisu with mascarpone and espresso.',
        price: 6.50,
        imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400',
        category: 'Desserts',
        isAvailable: true,
      },
    ],
  });

  // ── Sushi Zen Menu ─────────────────────────────────────────────────────────
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: sushiZen.id,
        name: 'Salmon Nigiri (6 pcs)',
        description: 'Hand-pressed sushi rice topped with premium Atlantic salmon.',
        price: 13.00,
        imageUrl: 'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400',
        category: 'Nigiri',
        isAvailable: true,
      },
      {
        restaurantId: sushiZen.id,
        name: 'Dragon Roll',
        description: 'Shrimp tempura inside, avocado and eel on top.',
        price: 16.50,
        imageUrl: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400',
        category: 'Rolls',
        isAvailable: true,
      },
      {
        restaurantId: sushiZen.id,
        name: 'Miso Soup',
        description: 'Traditional miso broth with tofu, seaweed and green onion.',
        price: 3.50,
        imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400',
        category: 'Soups',
        isAvailable: true,
      },
      {
        restaurantId: sushiZen.id,
        name: 'Sashimi Platter (12 pcs)',
        description: 'Chef\'s selection of fresh tuna, salmon and yellowtail sashimi.',
        price: 24.00,
        imageUrl: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
        category: 'Sashimi',
        isAvailable: true,
      },
    ],
  });

  // ── Spice Garden Menu ──────────────────────────────────────────────────────
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: spiceGarden.id,
        name: 'Butter Chicken',
        description: 'Tender chicken in a rich, creamy tomato-cashew sauce.',
        price: 12.50,
        imageUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400',
        category: 'Curries',
        isAvailable: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: 'Paneer Tikka Masala',
        description: 'Grilled cottage cheese cubes in spiced tomato-cream gravy.',
        price: 11.50,
        imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400',
        category: 'Curries',
        isAvailable: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: 'Garlic Naan (2 pcs)',
        description: 'Soft leavened bread baked in tandoor, brushed with garlic butter.',
        price: 3.50,
        imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400',
        category: 'Breads',
        isAvailable: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: 'Mango Lassi',
        description: 'Chilled yoghurt drink blended with Alphonso mango pulp.',
        price: 4.00,
        imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400',
        category: 'Drinks',
        isAvailable: true,
      },
    ],
  });

  console.log('  ✓ Created menu items for all restaurants');
  console.log('');
  console.log('✅ Seeding complete!');
  console.log(`   Restaurants : 4`);
  console.log(`   Menu Items  : 17`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
