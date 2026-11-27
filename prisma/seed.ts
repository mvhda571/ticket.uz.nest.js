import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const events = [
  {
    title: 'Yulduzlar Kechasi — Sevara Nazarkhan',
    description: "O'zbekistonning eng mashhur artistlari bilan unutilmas konsert kechasi.",
    category: 'KONSERT',
    imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
    date: new Date('2026-12-15T19:00:00'),
    venue: 'Humo Arena, Toshkent',
    price: 150000,
    rows: 5,
    seatsPerRow: 8,
  },
  {
    title: 'Sherlock Holmes — Teatr spektakli',
    description: 'Klassik detektiv hikoyaning zamonaviy sahnaga moslashuvi.',
    category: 'TEATR',
    imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800',
    date: new Date('2026-12-20T18:30:00'),
    venue: 'Alisher Navoiy teatri, Toshkent',
    price: 80000,
    rows: 6,
    seatsPerRow: 10,
  },
  {
    title: 'Dune: Part Three — Premyera',
    description: 'Ilmiy-fantastik eposning yangi qismi. IMAX formatida.',
    category: 'KINO',
    imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
    date: new Date('2026-12-05T21:00:00'),
    venue: 'CinemaPlus Magic City, Toshkent',
    price: 55000,
    rows: 8,
    seatsPerRow: 12,
  },
  {
    title: 'Pakhtakor vs Nasaf — Superliga',
    description: "O'zbekiston Superligasining eng qizg'in o'yini.",
    category: 'SPORT',
    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800',
    date: new Date('2026-12-10T17:00:00'),
    venue: 'Milliy Stadion, Toshkent',
    price: 45000,
    rows: 10,
    seatsPerRow: 15,
  },
  {
    title: 'Jazz Festival Tashkent 2026',
    description: 'Jahon jazz yulduzlari ishtirokidagi xalqaro festival.',
    category: 'KONSERT',
    imageUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a586?w=800',
    date: new Date('2026-12-25T20:00:00'),
    venue: 'Turkiston Saroyi, Toshkent',
    price: 200000,
    rows: 4,
    seatsPerRow: 8,
  },
  {
    title: 'Otello — Opera',
    description: 'Verdining mashhur operasi. Milliy opera va balet teatri.',
    category: 'TEATR',
    imageUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800',
    date: new Date('2027-01-08T19:00:00'),
    venue: 'Navoiy opera teatri, Toshkent',
    price: 120000,
    rows: 5,
    seatsPerRow: 10,
  },
];

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@ticket.uz';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';
  const adminHash = await bcrypt.hash(adminPassword, 10);
  const userHash = await bcrypt.hash('user123', 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { password: adminHash, name: 'Admin', role: 'ADMIN' },
    create: { email: adminEmail, password: adminHash, name: 'Admin', role: 'ADMIN' },
  });
  await prisma.user.upsert({
    where: { email: 'user@ticket.uz' },
    update: {},
    create: { email: 'user@ticket.uz', password: userHash, name: 'Ali Valiyev', role: 'USER' },
  });

  for (const ev of events) {
    if (await prisma.event.findFirst({ where: { title: ev.title } })) continue;
    const event = await prisma.event.create({ data: ev });
    const seats = [];
    for (let r = 1; r <= ev.rows; r++) {
      for (let n = 1; n <= ev.seatsPerRow; n++) {
        seats.push({ eventId: event.id, row: r, number: n });
      }
    }
    await prisma.seat.createMany({ d