// ============================================================
// API: Teacher Dashboard Data
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { QUIZ_ID } from '@/data/quiz-config';

export async function GET(request: NextRequest) {
  // Check teacher auth
  const authCookie = request.cookies.get('teacher_auth');
  if (!authCookie || authCookie.value !== 'authenticated') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createServerSupabase();

    // Get all sessions
    const { data: sessions, error } = await supabase
      .from('quiz_sessions')
      .select('*')
      .eq('quiz_id', QUIZ_ID)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Fetch sessions error:', error);
      return NextResponse.json({ error: 'Gagal mengambil data' }, { status: 500 });
    }

    // Get answers with scores for each session
    const sessionsWithScores = await Promise.all(
      (sessions || []).map(async (session) => {
        const { data: answers } = await supabase
          .from('answers')
          .select('teacher_score')
          .eq('session_id', session.id);

        const totalScore = answers
          ? answers.reduce((sum, a) => sum + (a.teacher_score || 0), 0)
          : null;

        return { ...session, total_score: totalScore };
      })
    );

    // Stats
    const stats = {
      total: sessionsWithScores.length,
      submitted: sessionsWithScores.filter((s) => s.status === 'submitted').length,
      in_progress: sessionsWithScores.filter((s) => s.status === 'in_progress').length,
      not_started: sessionsWithScores.filter((s) => s.status === 'not_started').length,
      expired: sessionsWithScores.filter((s) => s.status === 'expired').length,
    };

    return NextResponse.json({ sessions: sessionsWithScores, stats });
  } catch (err) {
    console.error('Dashboard error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
