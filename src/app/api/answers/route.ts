// ============================================================
// API: Save Answer (UPSERT)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const { sessionId, questionId, answerText, answerJson } = await request.json();

    if (!sessionId || !questionId) {
      return NextResponse.json({ error: 'session_id dan question_id diperlukan' }, { status: 400 });
    }

    const supabase = createServerSupabase();

    // Verify session is still in_progress
    const { data: session } = await supabase
      .from('quiz_sessions')
      .select('status, deadline_at')
      .eq('id', sessionId)
      .single();

    if (!session) {
      return NextResponse.json({ error: 'Sesi tidak ditemukan' }, { status: 404 });
    }

    if (session.status !== 'in_progress') {
      return NextResponse.json({ error: 'Sesi sudah selesai' }, { status: 400 });
    }

    // Check if deadline has passed
    if (session.deadline_at && new Date(session.deadline_at) <= new Date()) {
      // Auto-expire the session
      await supabase
        .from('quiz_sessions')
        .update({ status: 'expired', updated_at: new Date().toISOString() })
        .eq('id', sessionId);

      return NextResponse.json({ error: 'Waktu sudah habis' }, { status: 400 });
    }

    const now = new Date().toISOString();

    // UPSERT answer
    const { data, error } = await supabase
      .from('answers')
      .upsert(
        {
          session_id: sessionId,
          question_id: questionId,
          answer_text: answerText || null,
          answer_json: answerJson || null,
          saved_at: now,
          updated_at: now,
        },
        { onConflict: 'session_id,question_id' }
      )
      .select()
      .single();

    if (error) {
      console.error('Upsert answer error:', error);
      return NextResponse.json({ error: 'Gagal menyimpan jawaban' }, { status: 500 });
    }

    return NextResponse.json({ answer: data });
  } catch (err) {
    console.error('Answer save error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
