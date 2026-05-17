import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Get last 30 days analytics
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyStats = await db.siteAnalytics.findMany({
      where: { date: { gte: thirtyDaysAgo.toISOString().split('T')[0] } },
      orderBy: { date: 'desc' }
    });

    // Get totals
    const totalPlanners = await db.planner.count();
    const totalOrders = await db.order.count({ where: { status: 'completed' } });
    const totalUsers = await db.user.count();
    const totalRevenue = await db.order.aggregate({
      where: { status: 'completed' },
      _sum: { amount: true }
    });

    // Get recent events
    const recentEvents = await db.analyticsEvent.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' }
    });

    // Event type distribution
    const eventCounts = await db.analyticsEvent.groupBy({
      by: ['eventType'],
      _count: { eventType: true }
    });

    // Planner type distribution
    const plannerTypes = await db.planner.groupBy({
      by: ['type'],
      _count: { type: true }
    });

    return NextResponse.json({
      summary: {
        totalPlanners,
        totalOrders,
        totalUsers,
        totalRevenue: totalRevenue._sum.amount || 0,
      },
      dailyStats,
      recentEvents: recentEvents.map(e => ({
        ...e,
        metadata: e.metadata ? JSON.parse(e.metadata) : null
      })),
      eventCounts: eventCounts.map(e => ({ type: e.eventType, count: e._count.eventType })),
      plannerTypes: plannerTypes.map(p => ({ type: p.type, count: p._count.type }))
    });
  } catch (error) {
    console.error('Analytics stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
