// ============================================================
// Quiz Configuration & Seed Data
// ============================================================
// All questions are defined here centrally — never hardcoded in components.
// Soal 1, 3, 4 follow the PDF exactly. Soal 2 is the custom case study.

import { ScoringConfig } from '@/types';

export const QUIZ_ID = '00000000-0000-0000-0000-000000000001';

export const QUIZ_TITLE = 'Asesmen Informatika';
export const QUIZ_SUBTITLE = 'Komunikasi Informatika, Keterampilan Generik, dan Metakognitif';

export const TIMER_DURATION_MINUTES = 25;
export const TIMER_DURATION_SECONDS = TIMER_DURATION_MINUTES * 60; // 1500

export const SCORING: ScoringConfig = {
  1: 20,
  2: 40,
  3: 20,
  4: 20,
};

export const TOTAL_POINTS = Object.values(SCORING).reduce((a, b) => a + b, 0); // 100

export const QUESTIONS_SEED = [
  {
    quiz_id: QUIZ_ID,
    question_number: 1,
    question_text:
      "Informatika melatih kita menggunakan Keterampilan Abad 21 melalui 7 Aspek Praktik Lintas Bidang (PLB). Salah satu contohnya adalah 'Berkolaborasi'. Sebutkan 4 contoh Aspek PLB lainnya secara tepat!",
    question_type: 'text' as const,
    options: null,
    correct_answer: null, // manual grading
    points: 20,
  },
  {
    quiz_id: QUIZ_ID,
    question_number: 2,
    question_text:
      'Di negara X, kasus korupsi masih banyak terjadi. Berdasarkan 7 Aspek Praktik Lintas Bidang (PLB) yang telah kamu pelajari, aspek PLB apa saja yang menurutmu tidak diterapkan atau belum diterapkan dengan baik oleh pemerintah dalam menghadapi masalah tersebut? Jelaskan alasanmu dan berikan solusi yang menurutmu dapat dilakukan untuk memperbaiki kondisi tersebut.',
    question_type: 'text' as const,
    options: null,
    correct_answer: null, // manual grading
    points: 40,
  },
  {
    quiz_id: QUIZ_ID,
    question_number: 3,
    question_text: 'Tentukan apakah setiap pernyataan merupakan Task atau Role.',
    question_type: 'classification' as const,
    options: [
      { id: '3a', text: 'Desainer Grafis dan Visual Poster', choices: ['Task', 'Role'] },
      { id: '3b', text: 'Rangkuman materi dan validasi data dari artikel', choices: ['Task', 'Role'] },
      { id: '3c', text: 'Project Manager', choices: ['Task', 'Role'] },
      { id: '3d', text: 'Pemeriksaan dan perbaikan kesalahan program', choices: ['Task', 'Role'] },
    ],
    correct_answer: { '3a': 'Role', '3b': 'Task', '3c': 'Role', '3d': 'Task' },
    points: 20,
  },
  {
    quiz_id: QUIZ_ID,
    question_number: 4,
    question_text:
      'Tentukan apakah setiap pernyataan merupakan Jurnal Siswa atau Portfolio/Buku Kerja.',
    question_type: 'classification' as const,
    options: [
      {
        id: '4a',
        text: 'Catatan curhat kendala saat kode Python mengalami error syntax di baris 12 dan langkah-langkah yang dilakukan tim untuk memperbaikinya.',
        choices: ['Jurnal Siswa', 'Portfolio/Buku Kerja'],
      },
      {
        id: '4b',
        text: 'Berkas cetak poster Infografis A3 hasil desain akhir kelompok yang sudah siap dipamerkan.',
        choices: ['Jurnal Siswa', 'Portfolio/Buku Kerja'],
      },
      {
        id: '4c',
        text: 'Lembar refleksi mingguan mandiri tentang sejauh mana pemahaman saya terhadap materi Logika Informatika.',
        choices: ['Jurnal Siswa', 'Portfolio/Buku Kerja'],
      },
      {
        id: '4d',
        text: 'Draft cetak berkas rancangan algoritma (flowchart) dan kode program (.py) proyek akhir yang telah diuji coba.',
        choices: ['Jurnal Siswa', 'Portfolio/Buku Kerja'],
      },
    ],
    correct_answer: {
      '4a': 'Jurnal Siswa',
      '4b': 'Portfolio/Buku Kerja',
      '4c': 'Jurnal Siswa',
      '4d': 'Portfolio/Buku Kerja',
    },
    points: 20,
  },
];
