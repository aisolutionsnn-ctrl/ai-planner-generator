import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (user) {
      where.userId = user.id;
    }
    if (type) {
      where.type = type;
    }

    const planners = await db.planner.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        type: true,
        description: true,
        language: true,
        createdAt: true,
      }
    });

    return NextResponse.json({ planners });
  } catch (error) {
    console.error('List planners error:', error);
    return NextResponse.json({ error: 'Failed to fetch planners' }, { status: 500 });
  }
}
