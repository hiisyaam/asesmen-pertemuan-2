// ============================================================
// API: Get Questions (strips correct_answer for students)
// ============================================================

import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { QUIZ_ID } from '@/data/quiz-config';

export async function GET() {
  try {
    const supabase = createServerSupabase();

    const { data: questions, error } = await supabase
      .from('questions')
      .select('id, quiz_id, question_number, question_text, question_type, options, points, created_at')
      .eq('quiz_id', QUIZ_ID)
      .order('question_number');

    if (error) {
      console.error('Fetch questions error:', error);
      return NextResponse.json({ error: 'Gagal mengambil soal' }, { status: 500 });
    }

    // correct_answer is NOT included — stripped from the query
    return NextResponse.json({ questions });
  } catch (err) {
    console.error('Questions fetch error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
