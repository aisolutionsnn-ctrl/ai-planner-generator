import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const products = await db.product.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json({ products: products.map(p => ({ ...p, features: JSON.parse(p.features) })) });
  } catch (error) {
    console.error('Admin products error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { name, description, type, price, currency, features, icon, color, popular, active } = await request.json();

    if (!name || !type || price === undefined) {
      return NextResponse.json({ error: 'Name, type, and price are required' }, { status: 400 });
    }

    const product = await db.product.create({
      data: {
        name,
        description: description || '',
        type,
        price: parseFloat(price),
        currency: currency || 'RSD',
        features: JSON.stringify(features || []),
        icon: icon || null,
        color: color || null,
        popular: popular || false,
        active: active !== undefined ? active : true,
      }
    });

    return NextResponse.json({ product: { ...product, features: JSON.parse(product.features) } });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { id, ...data } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    if (data.features) {
      data.features = JSON.stringify(data.features);
    }
    if (data.price) {
      data.price = parseFloat(data.price);
    }

    const product = await db.product.update({
      where: { id },
      data
    });

    return NextResponse.json({ product: { ...product, features: JSON.parse(product.features) } });
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    await db.product.delete({ where: { id } });
    return NextResponse.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
