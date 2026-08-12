-- ============================================================
-- Supabase Database Schema for Asesmen Informatika
-- Run this SQL in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- Quiz table (parent container)
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subtitle TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 25,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('text', 'classification')),
  options JSONB,
  correct_answer JSONB,
  points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(quiz_id, question_number)
);

-- Quiz Sessions (student attempts)
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  alias TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'submitted', 'expired')),
  started_at TIMESTAMPTZ,
  deadline_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Answers table
CREATE TABLE IF NOT EXISTS answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  answer_text TEXT,
  answer_json JSONB,
  is_correct BOOLEAN,
  teacher_score NUMERIC,
  teacher_feedback TEXT,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(session_id, question_id)
);

-- ============================================================
-- INDEXES for performance with hundreds of concurrent students
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_quiz_sessions_quiz_id ON quiz_sessions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_status ON quiz_sessions(status);
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_alias ON quiz_sessions(alias);
CREATE INDEX IF NOT EXISTS idx_answers_session_id ON answers(session_id);
CREATE INDEX IF NOT EXISTS idx_answers_question_id ON answers(question_id);
CREATE INDEX IF NOT EXISTS idx_questions_quiz_id ON questions(quiz_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

-- Quizzes: everyone can read
CREATE POLICY "quizzes_read" ON quizzes FOR SELECT USING (true);

-- Questions: everyone can read (correct_answer is stripped by API, not by RLS)
CREATE POLICY "questions_read" ON questions FOR SELECT USING (true);

-- Quiz sessions: anyone can insert (student creates session)
CREATE POLICY "sessions_insert" ON quiz_sessions FOR INSERT WITH CHECK (true);

-- Quiz sessions: anyone can read their own (by session id stored in client)
CREATE POLICY "sessions_read" ON quiz_sessions FOR SELECT USING (true);

-- Quiz sessions: anyone can update (status transitions validated by server)
CREATE POLICY "sessions_update" ON quiz_sessions FOR UPDATE USING (true);

-- Answers: anyone can insert
CREATE POLICY "answers_insert" ON answers FOR INSERT WITH CHECK (true);

-- Answers: anyone can read (student reads own, teacher reads all via service key)
CREATE POLICY "answers_read" ON answers FOR SELECT USING (true);

-- Answers: anyone can update their own answers
CREATE POLICY "answers_update" ON answers FOR UPDATE USING (true);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Insert the quiz
INSERT INTO quizzes (id, title, subtitle, duration_minutes) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Asesmen Informatika', 'Komunikasi Informatika, Keterampilan Generik, dan Metakognitif', 25)
ON CONFLICT (id) DO NOTHING;

-- Insert questions
INSERT INTO questions (quiz_id, question_number, question_text, question_type, options, correct_answer, points) VALUES
(
  '00000000-0000-0000-0000-000000000001',
  1,
  'Informatika melatih kita menggunakan Keterampilan Abad 21 melalui 7 Aspek Praktik Lintas Bidang (PLB). Salah satu contohnya adalah ''Berkolaborasi''. Sebutkan 4 contoh Aspek PLB lainnya secara tepat!',
  'text',
  NULL,
  NULL,
  20
),
(
  '00000000-0000-0000-0000-000000000001',
  2,
  'Di negara X, kasus korupsi masih banyak terjadi. Berdasarkan 7 Aspek Praktik Lintas Bidang (PLB) yang telah kamu pelajari, aspek PLB apa saja yang menurutmu tidak diterapkan atau belum diterapkan dengan baik oleh pemerintah dalam menghadapi masalah tersebut? Jelaskan alasanmu dan berikan solusi yang menurutmu dapat dilakukan untuk memperbaiki kondisi tersebut.',
  'text',
  NULL,
  NULL,
  40
),
(
  '00000000-0000-0000-0000-000000000001',
  3,
  'Tentukan apakah setiap pernyataan merupakan Task atau Role.',
  'classification',
  '[
    {"id": "3a", "text": "Desainer Grafis dan Visual Poster", "choices": ["Task", "Role"]},
    {"id": "3b", "text": "Rangkuman materi dan validasi data dari artikel", "choices": ["Task", "Role"]},
    {"id": "3c", "text": "Project Manager", "choices": ["Task", "Role"]},
    {"id": "3d", "text": "Pemeriksaan dan perbaikan kesalahan program", "choices": ["Task", "Role"]}
  ]'::jsonb,
  '{"3a": "Role", "3b": "Task", "3c": "Role", "3d": "Task"}'::jsonb,
  20
),
(
  '00000000-0000-0000-0000-000000000001',
  4,
  'Tentukan apakah setiap pernyataan merupakan Jurnal Siswa atau Portfolio/Buku Kerja.',
  'classification',
  '[
    {"id": "4a", "text": "Catatan curhat kendala saat kode Python mengalami error syntax di baris 12 dan langkah-langkah yang dilakukan tim untuk memperbaikinya.", "choices": ["Jurnal Siswa", "Portfolio/Buku Kerja"]},
    {"id": "4b", "text": "Berkas cetak poster Infografis A3 hasil desain akhir kelompok yang sudah siap dipamerkan.", "choices": ["Jurnal Siswa", "Portfolio/Buku Kerja"]},
    {"id": "4c", "text": "Lembar refleksi mingguan mandiri tentang sejauh mana pemahaman saya terhadap materi Logika Informatika.", "choices": ["Jurnal Siswa", "Portfolio/Buku Kerja"]},
    {"id": "4d", "text": "Draft cetak berkas rancangan algoritma (flowchart) dan kode program (.py) proyek akhir yang telah diuji coba.", "choices": ["Jurnal Siswa", "Portfolio/Buku Kerja"]}
  ]'::jsonb,
  '{"4a": "Jurnal Siswa", "4b": "Portfolio/Buku Kerja", "4c": "Jurnal Siswa", "4d": "Portfolio/Buku Kerja"}'::jsonb,
  20
)
ON CONFLICT (quiz_id, question_number) DO NOTHING;
