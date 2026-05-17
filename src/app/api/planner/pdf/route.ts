import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    const { plannerId, content, title, type } = await request.json();

    let plannerContent = content;
    let plannerTitle = title;
    let plannerType = type;

    // If plannerId provided, fetch from database
    if (plannerId) {
      const planner = await db.planner.findUnique({ where: { id: plannerId } });
      if (!planner) {
        return NextResponse.json({ error: 'Planner not found' }, { status: 404 });
      }
      plannerContent = JSON.parse(planner.content);
      plannerTitle = planner.title;
      plannerType = planner.type;
    }

    if (!plannerContent) {
      return NextResponse.json({ error: 'No planner content provided' }, { status: 400 });
    }

    // Track analytics
    await db.analyticsEvent.create({
      data: {
        eventType: 'pdf_download',
        page: 'planner_creator',
        metadata: JSON.stringify({ plannerType: plannerType }),
        userId: user?.id || null
      }
    });

    // Generate HTML for PDF
    const html = generatePlannerHTML(plannerContent, plannerTitle, plannerType);

    return NextResponse.json({ html, title: plannerTitle, type: plannerType });
  } catch (error) {
    console.error('PDF generation error:', error);
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}

function generatePlannerHTML(content: Record<string, unknown>, title: string, type: string): string {
  const typeEmoji: Record<string, string> = { daily: '☀️', weekly: '📅', monthly: '🗓️' };
  const typeColors: Record<string, string> = {
    daily: '#f59e0b',
    weekly: '#10b981',
    monthly: '#8b5cf6'
  };
  const color = typeColors[type] || '#6366f1';

  let bodyContent = '';

  if (type === 'daily') {
    bodyContent = renderDailyPlanner(content);
  } else if (type === 'weekly') {
    bodyContent = renderWeeklyPlanner(content);
  } else if (type === 'monthly') {
    bodyContent = renderMonthlyPlanner(content);
  } else {
    bodyContent = `<pre>${JSON.stringify(content, null, 2)}</pre>`;
  }

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page { size: A4; margin: 20mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1a1a2e; line-height: 1.6; font-size: 11pt; }
  .header { text-align: center; margin-bottom: 24px; padding: 20px; border-bottom: 3px solid ${color}; }
  .header h1 { font-size: 24pt; color: ${color}; margin-bottom: 4px; }
  .header .subtitle { color: #666; font-size: 11pt; }
  .section { margin-bottom: 18px; page-break-inside: avoid; }
  .section-title { font-size: 14pt; font-weight: 700; color: ${color}; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1px solid #e5e7eb; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #f9fafb; border-radius: 8px; padding: 12px; border-left: 3px solid ${color}; }
  .card h4 { color: ${color}; margin-bottom: 4px; font-size: 11pt; }
  .card p, .card li { font-size: 10pt; color: #374151; }
  .item { display: flex; align-items: center; gap: 8px; padding: 4px 0; }
  .checkbox { width: 14px; height: 14px; border: 2px solid ${color}; border-radius: 3px; flex-shrink: 0; }
  .time { font-weight: 600; color: ${color}; min-width: 70px; }
  .affirmation { text-align: center; font-style: italic; color: ${color}; padding: 16px; margin: 20px 0; background: linear-gradient(135deg, #fef3c7, #f0fdf4); border-radius: 12px; font-size: 12pt; }
  ul { padding-left: 20px; }
  li { margin-bottom: 3px; }
  .week-day { margin-bottom: 12px; }
  .week-day h4 { color: ${color}; margin-bottom: 4px; }
  .footer { text-align: center; color: #9ca3af; font-size: 9pt; margin-top: 24px; padding-top: 12px; border-top: 1px solid #e5e7eb; }
</style>
</head>
<body>
<div class="header">
  <h1>${typeEmoji[type] || '📋'} ${title}</h1>
  <div class="subtitle">${type.charAt(0).toUpperCase() + type.slice(1)} Planner • ${new Date().toLocaleDateString('sr-RS')}</div>
</div>
${bodyContent}
<div class="footer">
  Generisano od strane AI Planner Generator • ${new Date().toLocaleDateString('sr-RS')}
</div>
</body>
</html>`;
}

function renderDailyPlanner(content: Record<string, unknown>): string {
  const sections: string[] = [];

  if (content.priorities) {
    const items = (content.priorities as string[]).map((p: string) => `<li><div class="checkbox"></div> ${p}</li>`).join('');
    sections.push(`<div class="section"><div class="section-title">🎯 Prioriteti</div><ul>${items}</ul></div>`);
  }

  if (content.morningRoutine) {
    const items = (content.morningRoutine as Array<{time?: string; activity?: string; duration?: string}>).map((item) =>
      `<div class="item"><div class="checkbox"></div><span class="time">${item.time || ''}</span><span>${item.activity || ''} ${item.duration ? `(${item.duration})` : ''}</span></div>`
    ).join('');
    sections.push(`<div class="section"><div class="section-title">🌅 Jutarnja rutina</div>${items}</div>`);
  }

  if (content.focusBlocks) {
    const items = (content.focusBlocks as Array<{task?: string; duration?: string; time?: string}>).map((item) =>
      `<div class="card"><h4>${item.time || ''}</h4><p>${item.task || ''} ${item.duration ? `• ${item.duration}` : ''}</p></div>`
    ).join('');
    sections.push(`<div class="section"><div class="section-title">💼 Fokus blokovi</div><div class="grid">${items}</div></div>`);
  }

  if (content.meals) {
    const items = (content.meals as Array<{meal?: string; time?: string; suggestion?: string}>).map((item) =>
      `<div class="card"><h4>${item.time || ''} - ${item.meal || ''}</h4><p>${item.suggestion || ''}</p></div>`
    ).join('');
    sections.push(`<div class="section"><div class="section-title">🍎 Obroci</div><div class="grid">${items}</div></div>`);
  }

  if (content.exercise) {
    const ex = content.exercise as {type?: string; duration?: string; time?: string};
    sections.push(`<div class="section"><div class="section-title">🏃 Vežbanje</div><div class="card"><h4>${ex.time || ''}</h4><p>${ex.type || ''} • ${ex.duration || ''}</p></div></div>`);
  }

  if (content.breaks) {
    const items = (content.breaks as Array<{activity?: string; duration?: string}>).map((item) =>
      `<div class="item"><div class="checkbox"></div><span>${item.activity || ''} (${item.duration || ''})</span></div>`
    ).join('');
    sections.push(`<div class="section"><div class="section-title">☕ Pauze</div>${items}</div>`);
  }

  if (content.eveningRoutine) {
    const items = (content.eveningRoutine as Array<{time?: string; activity?: string}>).map((item) =>
      `<div class="item"><div class="checkbox"></div><span class="time">${item.time || ''}</span><span>${item.activity || ''}</span></div>`
    ).join('');
    sections.push(`<div class="section"><div class="section-title">🌙 Večernja rutina</div>${items}</div>`);
  }

  if (content.reflection) {
    const items = (content.reflection as string[]).map((q: string) => `<li>${q}</li>`).join('');
    sections.push(`<div class="section"><div class="section-title">🤔 Refleksija</div><ul>${items}</ul></div>`);
  }

  if (content.affirmation) {
    sections.push(`<div class="affirmation">"${content.affirmation}"</div>`);
  }

  return sections.join('');
}

function renderWeeklyPlanner(content: Record<string, unknown>): string {
  const sections: string[] = [];

  if (content.weekGoal) {
    sections.push(`<div class="section"><div class="section-title">🎯 Cilj nedelje</div><p style="font-size:12pt; font-weight:600;">${content.weekGoal}</p></div>`);
  }

  if (content.weeklyPriorities) {
    const items = (content.weeklyPriorities as string[]).map((p: string) => `<li><div class="checkbox"></div> ${p}</li>`).join('');
    sections.push(`<div class="section"><div class="section-title">📋 Nedeljni prioriteti</div><ul>${items}</ul></div>`);
  }

  if (content.dailyOverview) {
    const days = (content.dailyOverview as Array<{day?: string; theme?: string; mainTasks?: string[]; focus?: string}>).map((day) => {
      const tasks = (day.mainTasks || []).map((t: string) => `<li><div class="checkbox"></div> ${t}</li>`).join('');
      return `<div class="week-day"><h4>${day.day || ''} — ${day.theme || ''}</h4><p style="color:#6b7280; font-size:10pt;">Fokus: ${day.focus || ''}</p><ul>${tasks}</ul></div>`;
    }).join('');
    sections.push(`<div class="section"><div class="section-title">📅 Pregled dana</div>${days}</div>`);
  }

  if (content.habits) {
    const items = (content.habits as Array<{name?: string; target?: number}>).map((h) =>
      `<div class="card"><h4>${h.name || ''}</h4><p>Cilj: ${h.target || 0} dana</p></div>`
    ).join('');
    sections.push(`<div class="section"><div class="section-title">✅ Navike za praćenje</div><div class="grid">${items}</div></div>`);
  }

  if (content.selfCare) {
    const items = (content.selfCare as string[]).map((s: string) => `<li>${s}</li>`).join('');
    sections.push(`<div class="section"><div class="section-title">🧘 Briga o sebi</div><ul>${items}</ul></div>`);
  }

  if (content.weeklyReflection) {
    const items = (content.weeklyReflection as string[]).map((q: string) => `<li>${q}</li>`).join('');
    sections.push(`<div class="section"><div class="section-title">🤔 Refleksija</div><ul>${items}</ul></div>`);
  }

  if (content.affirmation) {
    sections.push(`<div class="affirmation">"${content.affirmation}"</div>`);
  }

  return sections.join('');
}

function renderMonthlyPlanner(content: Record<string, unknown>): string {
  const sections: string[] = [];

  if (content.monthGoal) {
    sections.push(`<div class="section"><div class="section-title">🎯 Cilj meseca</div><p style="font-size:12pt; font-weight:600;">${content.monthGoal}</p></div>`);
  }

  if (content.monthlyPriorities) {
    const items = (content.monthlyPriorities as string[]).map((p: string) => `<li><div class="checkbox"></div> ${p}</li>`).join('');
    sections.push(`<div class="section"><div class="section-title">📋 Mesečni prioriteti</div><ul>${items}</ul></div>`);
  }

  if (content.weeklyBreakdown) {
    const weeks = (content.weeklyBreakdown as Array<{week?: string; theme?: string; keyTasks?: string[]; milestone?: string}>).map((week) => {
      const tasks = (week.keyTasks || []).map((t: string) => `<li><div class="checkbox"></div> ${t}</li>`).join('');
      return `<div class="week-day"><h4>${week.week || ''} — ${week.theme || ''}</h4><p style="color:#6b7280; font-size:10pt;">Milestone: ${week.milestone || ''}</p><ul>${tasks}</ul></div>`;
    }).join('');
    sections.push(`<div class="section"><div class="section-title">📅 Pregled po nedeljama</div>${weeks}</div>`);
  }

  if (content.habitsToBuild) {
    const items = (content.habitsToBuild as Array<{name?: string; description?: string}>).map((h) =>
      `<div class="card"><h4>${h.name || ''}</h4><p>${h.description || ''}</p></div>`
    ).join('');
    sections.push(`<div class="section"><div class="section-title">✅ Navike za izgradnju</div><div class="grid">${items}</div></div>`);
  }

  if (content.selfCareGoals) {
    const items = (content.selfCareGoals as string[]).map((s: string) => `<li>${s}</li>`).join('');
    sections.push(`<div class="section"><div class="section-title">🧘 Ciljevi za brigu o sebi</div><ul>${items}</ul></div>`);
  }

  if (content.financialGoals) {
    const items = (content.financialGoals as string[]).map((f: string) => `<li>${f}</li>`).join('');
    sections.push(`<div class="section"><div class="section-title">💰 Finansijski ciljevi</div><ul>${items}</ul></div>`);
  }

  if (content.monthlyReflection) {
    const items = (content.monthlyReflection as string[]).map((q: string) => `<li>${q}</li>`).join('');
    sections.push(`<div class="section"><div class="section-title">🤔 Refleksija</div><ul>${items}</ul></div>`);
  }

  if (content.affirmation) {
    sections.push(`<div class="affirmation">"${content.affirmation}"</div>`);
  }

  return sections.join('');
}
