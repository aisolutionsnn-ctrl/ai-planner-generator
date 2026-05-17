import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function POST() {
  try {
    // Create admin user
    const existingAdmin = await db.user.findUnique({ where: { email: 'admin@planner.ai' } });
    if (!existingAdmin) {
      const hashedPassword = await hashPassword('admin123');
      await db.user.create({
        data: { email: 'admin@planner.ai', name: 'Admin', password: hashedPassword, role: 'admin' }
      });
    }

    // Create demo user
    const existingDemo = await db.user.findUnique({ where: { email: 'demo@planner.ai' } });
    if (!existingDemo) {
      const hashedPassword = await hashPassword('demo123');
      await db.user.create({
        data: { email: 'demo@planner.ai', name: 'Demo Korisnik', password: hashedPassword, role: 'user' }
      });
    }

    // Create products
    const existingProducts = await db.product.count();
    if (existingProducts === 0) {
      await db.product.createMany({
        data: [
          {
            name: 'Daily Planner',
            description: 'Kompletni dnevni planer sa jutarnjom rutinom, fokus blokovima, obrocima i vecernjom refleksijom.',
            type: 'daily',
            price: 499,
            currency: 'RSD',
            features: JSON.stringify(['Jutarnja rutina', 'Fokus blokovi', 'Plan obroka', 'Vežbanje', 'Refleksija', 'PDF download']),
            icon: 'sun',
            color: '#f59e0b',
            popular: false,
            active: true,
          },
          {
            name: 'Weekly Planner',
            description: 'Detaljni nedeljni planer sa pregledom dana, navikama za praćenje i brigom o sebi.',
            type: 'weekly',
            price: 799,
            currency: 'RSD',
            features: JSON.stringify(['Pregled 7 dana', 'Nedeljni ciljevi', 'Praćenje navika', 'Briga o sebi', 'Refleksija', 'PDF download']),
            icon: 'calendar',
            color: '#10b981',
            popular: true,
            active: true,
          },
          {
            name: 'Monthly Planner',
            description: 'Sveobuhvatni mesečni planer sa nedeljnim pregledom, finansijskim ciljevima i navikama.',
            type: 'monthly',
            price: 1299,
            currency: 'RSD',
            features: JSON.stringify(['Nedeljni pregled', 'Mesečni ciljevi', 'Finansijski ciljevi', 'Navike za izgradnju', 'Briga o sebi', 'PDF download']),
            icon: 'calendar-days',
            color: '#8b5cf6',
            popular: false,
            active: true,
          },
          {
            name: 'Complete Bundle',
            description: 'Kompletan paket sa dnevni, nedeljni i mesečni planer. Uštedite 30%!',
            type: 'bundle',
            price: 1799,
            currency: 'RSD',
            features: JSON.stringify(['Daily Planner', 'Weekly Planner', 'Monthly Planner', 'Ušteda 30%', 'Prioritetni pristup', 'Besplatna ažuriranja', 'PDF download']),
            icon: 'package',
            color: '#ef4444',
            popular: true,
            active: true,
          }
        ]
      });
    }

    return NextResponse.json({ message: 'Seed data created successfully' });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Failed to seed data' }, { status: 500 });
  }
}
