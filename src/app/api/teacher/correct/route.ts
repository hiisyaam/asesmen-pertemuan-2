// ============================================================
// API: Teacher - Save Correction (score + feedback)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const authCookie = request.cookies.get('teacher_auth');
  if (!authCookie || authCookie.value !== 'authenticated') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { corrections } = await request.json();

    if (!Array.isArray(corrections)) {
      return NextResponse.json({ error: 'Format tidak valid' }, { status: 400 });
    }

    const supabase = createServerSupabase();
    const now = new Date().toISOString();

    for (const correction of corrections) {
      const { answerId, score, feedback } = correction;

      if (!answerId) continue;

      await supabase
        .from('answers')
        .update({
          teacher_score: score !== undefined ? score : null,
          teacher_feedback: feedback || null,
          updated_at: now,
        })
        .eq('id', answerId);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Correction error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
