// ============================================================
// API: Submit / Expire Session
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const { sessionId, action } = await request.json();

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID diperlukan' }, { status: 400 });
    }

    if (!['submit', 'expire'].includes(action)) {
      return NextResponse.json({ error: 'Action tidak valid' }, { status: 400 });
    }

    const supabase = createServerSupabase();

    // Get current session
    const { data: session, error: fetchErr } = await supabase
      .from('quiz_sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (fetchErr || !session) {
      return NextResponse.json({ error: 'Sesi tidak ditemukan' }, { status: 404 });
    }

    // Validate state transition
    if (session.status !== 'in_progress') {
      return NextResponse.json({
        error: `Sesi sudah ${session.status}, tidak dapat diubah`,
      }, { status: 400 });
    }

    const now = new Date();
    const deadline = new Date(session.deadline_at);
    const isExpired = deadline <= now;

    // If trying to submit but time is up, force expire
    const newStatus = isExpired ? 'expired' : (action === 'submit' ? 'submitted' : 'expired');

    // Auto-grade classification questions
    const { data: answers } = await supabase
      .from('answers')
      .select('*, question:questions(*)')
      .eq('session_id', sessionId);

    if (answers) {
      for (const ans of answers) {
        if (ans.question?.question_type === 'classification' && ans.question?.correct_answer && ans.answer_json) {
          const correct = ans.question.correct_answer as Record<string, string>;
          const student = ans.answer_json as Record<string, string>;

          // Check if all answers match
          const allCorrect = Object.keys(correct).every(
            (key) => student[key] === correct[key]
          );

          // Calculate partial score
          const totalItems = Object.keys(correct).length;
          const correctItems = Object.keys(correct).filter(
            (key) => student[key] === correct[key]
          ).length;

          const score = Math.round((correctItems / totalItems) * ans.question.points);

          await supabase
            .from('answers')
            .update({
              is_correct: allCorrect,
              teacher_score: score,
              updated_at: now.toISOString(),
            })
            .eq('id', ans.id);
        }
      }
    }

    // Update session status
    const updateData: Record<string, unknown> = {
      status: newStatus,
      updated_at: now.toISOString(),
    };

    if (newStatus === 'submitted') {
      updateData.submitted_at = now.toISOString();
    }

    const { error: updateErr } = await supabase
      .from('quiz_sessions')
      .update(updateData)
      .eq('id', sessionId);

    if (updateErr) {
      console.error('Submit error:', updateErr);
      return NextResponse.json({ error: 'Gagal menyimpan' }, { status: 500 });
    }

    return NextResponse.json({ status: newStatus });
  } catch (err) {
    console.error('Submit error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
