// ============================================================
// API: Teacher Login (simple password auth)
// ============================================================

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();
    const teacherPassword = process.env.TEACHER_PASSWORD || 'guru2026';

    if (password !== teacherPassword) {
      return NextResponse.json({ error: 'Password salah' }, { status: 401 });
    }

    // Set a simple auth cookie
    const response = NextResponse.json({ success: true });
    response.cookies.set('teacher_auth', 'authenticated', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 8, // 8 hours
      path: '/',
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
