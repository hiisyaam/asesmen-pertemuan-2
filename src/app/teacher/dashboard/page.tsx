'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { QuizSession, DashboardStats } from '@/types';
import { QUIZ_TITLE, TOTAL_POINTS } from '@/data/quiz-config';
import { formatTime } from '@/lib/timer/utils';
import { generateAllStudentsPdf } from '@/lib/pdf/export';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import LoadingState from '@/components/ui/LoadingState';
import Toast from '@/components/ui/Toast';

export default function TeacherDashboard() {
  const router = useRouter();
  const [sessions, setSessions] = useState<(QuizSession & { total_score: number | null })[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch('/api/teacher/sessions');
      if (res.status === 401) {
        router.push('/teacher/login');
        return;
      }
      
      const data = await res.json();
      if (res.ok) {
        setSessions(data.sessions);
        setStats(data.stats);
      }
    } catch (err) {
      setToast({ message: 'Gagal mengambil data dashboard', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/teacher/logout', { method: 'POST' });
    router.push('/teacher/login');
  };

  const handleExportAll = async () => {
    setExporting(true);
    try {
      generateAllStudentsPdf(sessions);
      setToast({ message: 'Berhasil mengunduh rekap siswa', type: 'success' });
    } catch (err) {
      setToast({ message: 'Gagal membuat PDF rekap', type: 'error' });
    } finally {
      setExporting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return <Badge variant="success">Submitted</Badge>;
      case 'in_progress':
        return <Badge variant="info">Sedang Mengerjakan</Badge>;
      case 'expired':
        return <Badge variant="warning">Waktu Habis</Badge>;
      default:
        return <Badge variant="neutral">Belum Mulai</Badge>;
    }
  };

  const formatDateTime = (isoStr: string | null) => {
    if (!isoStr) return '-';
    return new Date(isoStr).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <LoadingState message="Memuat Dashboard..." />;
  }

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-surface-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-surface-900 text-lg">Dashboard Guru</h1>
              <p className="text-xs text-surface-500">{QUIZ_TITLE}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={fetchDashboardData} size="sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </Button>
            <Button variant="ghost" onClick={handleLogout} size="sm">Keluar</Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 space-y-8">
        {/* Stats Row */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card p-5">
              <p className="text-sm font-medium text-surface-500 mb-1">Total Peserta</p>
              <p className="text-3xl font-bold text-surface-900">{stats.total}</p>
            </div>
            <div className="card p-5">
              <p className="text-sm font-medium text-surface-500 mb-1">Sudah Submit</p>
              <p className="text-3xl font-bold text-success-600">{stats.submitted}</p>
            </div>
            <div className="card p-5">
              <p className="text-sm font-medium text-surface-500 mb-1">Sedang Mengerjakan</p>
              <p className="text-3xl font-bold text-primary-600">{stats.in_progress}</p>
            </div>
            <div className="card p-5">
              <p className="text-sm font-medium text-surface-500 mb-1">Waktu Habis / Expired</p>
              <p className="text-3xl font-bold text-warning-600">{stats.expired}</p>
            </div>
          </div>
        )}

        {/* Table Section */}
        <div className="card flex flex-col">
          <div className="p-5 border-b border-surface-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-surface-900">Daftar Hasil Asesmen Siswa</h2>
            <Button onClick={handleExportAll} loading={exporting} variant="secondary" size="sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Rekap Semua Siswa
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-surface-600">
              <thead className="bg-surface-50 text-surface-700 uppercase font-semibold text-xs">
                <tr>
                  <th className="px-5 py-4 w-12 text-center">No</th>
                  <th className="px-5 py-4">Alias</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Waktu Mulai</th>
                  <th className="px-5 py-4">Waktu Submit</th>
                  <th className="px-5 py-4 text-center">Score</th>
                  <th className="px-5 py-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {sessions.map((session, index) => (
                  <tr key={session.id} className="hover:bg-surface-50/50 transition-colors">
                    <td className="px-5 py-4 text-center font-medium text-surface-900">{index + 1}</td>
                    <td className="px-5 py-4 font-medium text-surface-900">{session.alias}</td>
                    <td className="px-5 py-4">{getStatusBadge(session.status)}</td>
                    <td className="px-5 py-4">{formatDateTime(session.started_at)}</td>
                    <td className="px-5 py-4">
                      {session.status === 'expired' && session.deadline_at
                        ? formatDateTime(session.deadline_at)
                        : formatDateTime(session.submitted_at)}
                    </td>
                    <td className="px-5 py-4 text-center">
                      {(session.status === 'submitted' || session.status === 'expired') && session.total_score !== null ? (
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-primary-50 text-primary-700 font-bold">
                          {session.total_score} / {TOTAL_POINTS}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <Button
                        size="sm"
                        variant={session.status === 'in_progress' ? 'secondary' : 'primary'}
                        onClick={() => router.push(`/teacher/dashboard/${session.id}`)}
                      >
                        {(session.status === 'submitted' || session.status === 'expired') ? 'Koreksi & Lihat' : 'Lihat'}
                      </Button>
                    </td>
                  </tr>
                ))}

                {sessions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-surface-500">
                      Belum ada peserta yang mengikuti asesmen.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
