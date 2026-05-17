import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const orders = await db.order.findMany({
      where: { userId: user.id },
      include: { product: true },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    const { productId, customerName, customerEmail } = await request.json();

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const order = await db.order.create({
      data: {
        userId: user?.id || null,
        productId,
        amount: product.price,
        currency: product.currency,
        status: 'completed',
        customerName: customerName || user?.name || null,
        customerEmail: customerEmail || user?.email || null
      }
    });

    // Update product order count
    await db.product.update({
      where: { id: productId },
      data: { orderCount: { increment: 1 } }
    });

    // Track analytics
    await db.analyticsEvent.create({
      data: {
        eventType: 'purchase',
        page: 'shop',
        metadata: JSON.stringify({ productId, orderId: order.id, amount: product.price }),
        userId: user?.id || null
      }
    });

    return NextResponse.json({ order, message: 'Order created successfully' });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
