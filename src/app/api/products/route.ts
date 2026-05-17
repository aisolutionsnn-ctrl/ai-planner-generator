import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const products = await db.product.findMany({
      where: { active: true },
      orderBy: [
        { popular: 'desc' },
        { price: 'asc' }
      ]
    });

    return NextResponse.json({ products: products.map(p => ({
      ...p,
      features: JSON.parse(p.features)
    }))});
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
