// ============================================================
// API: Create Session (POST) / Resume Session (GET)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { QUIZ_ID, TIMER_DURATION_SECONDS } from '@/data/quiz-config';

// POST: Create a new session
export async function POST(request: NextRequest) {
  try {
    const { alias } = await request.json();

    if (!alias || typeof alias !== 'string') {
      return NextResponse.json({ error: 'Alias wajib diisi' }, { status: 400 });
    }

    const trimmed = alias.trim();
    if (trimmed.length < 2 || trimmed.length > 50) {
      return NextResponse.json({ error: 'Alias harus 2-50 karakter' }, { status: 400 });
    }

    const supabase = createServerSupabase();

    // Create session
    const now = new Date();
    const deadline = new Date(now.getTime() + TIMER_DURATION_SECONDS * 1000);

    const { data: session, error } = await supabase
      .from('quiz_sessions')
      .insert({
        quiz_id: QUIZ_ID,
        alias: trimmed,
        status: 'in_progress',
        started_at: now.toISOString(),
        deadline_at: deadline.toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Create session error:', error);
      return NextResponse.json({ error: 'Gagal membuat sesi' }, { status: 500 });
    }

    return NextResponse.json({ session });
  } catch (err) {
    console.error('Session creation error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET: Resume an existing session
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get('id');

  if (!sessionId) {
    return NextResponse.json({ error: 'Session ID diperlukan' }, { status: 400 });
  }

  try {
    const supabase = createServerSupabase();

    const { data: session, error } = await supabase
      .from('quiz_sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (error || !session) {
      return NextResponse.json({ error: 'Sesi tidak ditemukan' }, { status: 404 });
    }

    // Check if expired
    if (session.status === 'in_progress' && session.deadline_at) {
      const deadline = new Date(session.deadline_at);
      if (deadline <= new Date()) {
        // Auto-expire
        await supabase
          .from('quiz_sessions')
          .update({ status: 'expired', updated_at: new Date().toISOString() })
          .eq('id', sessionId);

        session.status = 'expired';
      }
    }

    return NextResponse.json({ session });
  } catch (err) {
    console.error('Session fetch error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
