'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { teacherLoginSchema } from '@/lib/validation/schemas';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function TeacherLogin() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = teacherLoginSchema.safeParse({ password });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/teacher/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        router.push('/teacher/dashboard');
      } else {
        const data = await res.json();
        setError(data.error || 'Login gagal');
        setLoading(false);
      }
    } catch {
      setError('Koneksi gagal');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-surface-50">
      <div className="w-full max-w-sm animate-slide-up">
        <div className="card-static p-8">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-surface-800 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-surface-900 mb-1">Login Guru</h1>
            <p className="text-sm text-surface-500">Masuk ke Dashboard Asesmen</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="password"
              label="Password"
              placeholder="Masukkan password admin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={error}
              autoFocus
            />

            <Button type="submit" fullWidth loading={loading}>
              Masuk
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => router.push('/')}
              className="text-xs text-surface-400 hover:text-surface-600 transition-colors"
            >
              ← Kembali ke halaman siswa
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
