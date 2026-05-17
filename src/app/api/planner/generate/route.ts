import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    const { type, title, description, preferences, language } = await request.json();

    if (!type || !['daily', 'weekly', 'monthly'].includes(type)) {
      return NextResponse.json({ error: 'Valid planner type is required (daily, weekly, monthly)' }, { status: 400 });
    }

    // Generate planner content using AI
    const zai = await ZAI.create();

    const systemPrompt = `You are an expert planner and productivity coach. Generate personalized planner content in ${language === 'sr' ? 'Serbian' : 'English'} language. Return ONLY valid JSON, no markdown, no code blocks.`;

    const typeDescriptions: Record<string, string> = {
      daily: `Generate a detailed daily planner with the following sections:
- "morningRoutine": array of 4-5 morning activities with time slots
- "focusBlocks": array of 3-4 focus work blocks with duration and task suggestions
- "breaks": array of 3-4 break activities with duration
- "meals": array of 3 meals with time and healthy suggestions
- "exercise": object with type, duration, and time
- "eveningRoutine": array of 3-4 evening activities
- "reflection": array of 3 reflection questions
- "priorities": array of top 3-5 priorities
- "notes": string with productivity tips
- "affirmation": string with a motivational affirmation`,

      weekly: `Generate a detailed weekly planner with the following sections:
- "weekGoal": string with the main weekly goal
- "dailyOverview": array of 7 days (Monday-Sunday), each with "day", "theme", "mainTasks" (array of 3-4 tasks), "focus" (string)
- "weeklyPriorities": array of 5 priorities
- "habits": array of 5 habits to track with "name" and "target" (number of days)
- "selfCare": array of 4 self-care activities
- "weeklyReflection": array of 4 reflection questions
- "affirmation": string with a motivational affirmation`,

      monthly: `Generate a detailed monthly planner with the following sections:
- "monthGoal": string with the main monthly goal
- "weeklyBreakdown": array of 4 weeks, each with "week", "theme", "keyTasks" (array of 4-5 tasks), "milestone" (string)
- "monthlyPriorities": array of 5-6 priorities
- "habitsToBuild": array of 4-5 habits with "name" and "description"
- "selfCareGoals": array of 4 self-care goals
- "financialGoals": array of 3 financial targets
- "monthlyReflection": array of 5 reflection questions
- "affirmation": string with a motivational affirmation`
    };

    const userPrompt = `Create a ${type} planner with these details:
Title: ${title || `${type.charAt(0).toUpperCase() + type.slice(1)} Planner`}
${description ? `Description: ${description}` : ''}
${preferences ? `User preferences: ${preferences}` : ''}

${typeDescriptions[type]}

Respond with valid JSON only. No markdown formatting, no code blocks, just the raw JSON object.`;

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      thinking: { type: 'disabled' }
    });

    let content = completion.choices[0]?.message?.content || '';
    
    // Clean up the response - remove markdown code blocks if present
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let parsedContent;
    try {
      parsedContent = JSON.parse(content);
    } catch {
      // If parsing fails, wrap in a basic structure
      parsedContent = { rawContent: content, type, title: title || `${type.charAt(0).toUpperCase() + type.slice(1)} Planner` };
    }

    // Save to database
    const planner = await db.planner.create({
      data: {
        userId: user?.id || null,
        title: title || `${type.charAt(0).toUpperCase() + type.slice(1)} Planner`,
        type,
        description: description || null,
        content: JSON.stringify(parsedContent),
        language: language || 'sr'
      }
    });

    // Track analytics
    await db.analyticsEvent.create({
      data: {
        eventType: 'planner_generated',
        page: 'planner_creator',
        metadata: JSON.stringify({ plannerType: type, plannerId: planner.id }),
        userId: user?.id || null
      }
    });

    return NextResponse.json({
      planner: {
        id: planner.id,
        title: planner.title,
        type: planner.type,
        content: parsedContent,
        createdAt: planner.createdAt
      }
    });
  } catch (error) {
    console.error('Planner generation error:', error);
    return NextResponse.json({ error: 'Failed to generate planner' }, { status: 500 });
  }
}
