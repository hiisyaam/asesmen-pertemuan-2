// ============================================================
// API: Teacher Logout
// ============================================================

import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete('teacher_auth');
  return response;
}
