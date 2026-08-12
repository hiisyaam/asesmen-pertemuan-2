// ============================================================
// API: Teacher - Get Session Detail with Answers
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authCookie = request.cookies.get('teacher_auth');
  if (!authCookie || authCookie.value !== 'authenticated') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: sessionId } = await params;

  try {
    const supabase = createServerSupabase();

    const { data: session, error: sessionErr } = await supabase
      .from('quiz_sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionErr || !session) {
      return NextResponse.json({ error: 'Sesi tidak ditemukan' }, { status: 404 });
    }

    const { data: answers, error: answersErr } = await supabase
      .from('answers')
      .select('*, question:questions(*)')
      .eq('session_id', sessionId)
      .order('created_at');

    if (answersErr) {
      console.error('Fetch answers error:', answersErr);
      return NextResponse.json({ error: 'Gagal mengambil jawaban' }, { status: 500 });
    }

    // Sort answers by question number
    const sortedAnswers = (answers || []).sort(
      (a, b) => (a.question?.question_number || 0) - (b.question?.question_number || 0)
    );

    return NextResponse.json({ session, answers: sortedAnswers });
  } catch (err) {
    console.error('Session detail error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
