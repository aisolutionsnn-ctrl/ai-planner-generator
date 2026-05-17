import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Dashboard stats
    const totalUsers = await db.user.count();
    const totalPlanners = await db.planner.count();
    const totalOrders = await db.order.count();
    const totalRevenue = await db.order.aggregate({
      where: { status: 'completed' },
      _sum: { amount: true }
    });

    // Revenue by day (last 14 days)
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    const dailyStats = await db.siteAnalytics.findMany({
      where: { date: { gte: fourteenDaysAgo.toISOString().split('T')[0] } },
      orderBy: { date: 'asc' }
    });

    // Planner types breakdown
    const plannerByType = await db.planner.groupBy({
      by: ['type'],
      _count: { type: true }
    });

    // Orders by status
    const ordersByStatus = await db.order.groupBy({
      by: ['status'],
      _count: { status: true },
      _sum: { amount: true }
    });

    // Recent activity
    const recentPlanners = await db.planner.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, type: true, createdAt: true }
    });

    const recentOrders = await db.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { product: { select: { name: true } } }
    });

    return NextResponse.json({
      stats: {
        totalUsers,
        totalPlanners,
        totalOrders,
        totalRevenue: totalRevenue._sum.amount || 0
      },
      dailyStats,
      plannerByType: plannerByType.map(p => ({ type: p.type, count: p._count.type })),
      ordersByStatus: ordersByStatus.map(o => ({ status: o.status, count: o._count.status, revenue: o._sum.amount || 0 })),
      recentPlanners,
      recentOrders
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return NextResponse.json({ error: 'Failed to fetch admin analytics' }, { status: 500 });
  }
}
