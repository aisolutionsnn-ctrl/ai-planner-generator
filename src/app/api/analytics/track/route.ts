import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { eventType, page, source, metadata, sessionId, userId } = await request.json();

    if (!eventType) {
      return NextResponse.json({ error: 'Event type is required' }, { status: 400 });
    }

    await db.analyticsEvent.create({
      data: {
        eventType,
        page: page || null,
        source: source || null,
        metadata: metadata ? JSON.stringify(metadata) : null,
        sessionId: sessionId || null,
        userId: userId || null
      }
    });

    // Update daily analytics
    const today = new Date().toISOString().split('T')[0];
    const existing = await db.siteAnalytics.findUnique({ where: { date: today } });
    
    if (existing) {
      const updates: Record<string, number> = {};
      if (eventType === 'page_view') updates.pageViews = existing.pageViews + 1;
      if (eventType === 'planner_generated') updates.plannersGenerated = existing.plannersGenerated + 1;
      if (eventType === 'pdf_download') updates.pdfDownloads = existing.pdfDownloads + 1;
      if (eventType === 'purchase') updates.purchases = existing.purchases + 1;

      if (Object.keys(updates).length > 0) {
        await db.siteAnalytics.update({ where: { date: today }, data: updates });
      }
    } else {
      await db.siteAnalytics.create({
        data: {
          date: today,
          visitors: 1,
          pageViews: eventType === 'page_view' ? 1 : 0,
          plannersGenerated: eventType === 'planner_generated' ? 1 : 0,
          pdfDownloads: eventType === 'pdf_download' ? 1 : 0,
          purchases: eventType === 'purchase' ? 1 : 0,
          revenue: 0
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Analytics track error:', error);
    return NextResponse.json({ error: 'Failed to track event' }, { status: 500 });
  }
}
