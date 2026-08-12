// ============================================================
// API: Get saved answers for a session
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get('sessionId');

  if (!sessionId) {
    return NextResponse.json({ error: 'Session ID diperlukan' }, { status: 400 });
  }

  try {
    const supabase = createServerSupabase();

    const { data: answers, error } = await supabase
      .from('answers')
      .select('*')
      .eq('session_id', sessionId);

    if (error) {
      console.error('Fetch answers error:', error);
      return NextResponse.json({ error: 'Gagal mengambil jawaban' }, { status: 500 });
    }

    return NextResponse.json({ answers: answers || [] });
  } catch (err) {
    console.error('Answers fetch error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
