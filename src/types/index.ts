// ============================================================
// Database & Application Types
// ============================================================

export type SessionStatus = 'not_started' | 'in_progress' | 'submitted' | 'expired';

export type QuestionType = 'text' | 'classification';

export interface QuizSession {
  id: string;
  quiz_id: string;
  alias: string;
  status: SessionStatus;
  started_at: string | null;
  deadline_at: string | null;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  quiz_id: string;
  question_number: number;
  question_text: string;
  question_type: QuestionType;
  options: ClassificationOption[] | null;
  correct_answer: Record<string, string> | null;
  points: number;
  created_at: string;
}

export interface ClassificationOption {
  id: string;
  text: string;
  choices: string[];
}

export interface Answer {
  id: string;
  session_id: string;
  question_id: string;
  answer_text: string | null;
  answer_json: Record<string, string> | null;
  is_correct: boolean | null;
  teacher_score: number | null;
  teacher_feedback: string | null;
  saved_at: string;
  created_at: string;
  updated_at: string;
}

// ============================================================
// UI / Component Types
// ============================================================

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface QuestionNavItem {
  number: number;
  answered: boolean;
  active: boolean;
}

export interface TeacherSessionView extends QuizSession {
  total_score: number | null;
  answers: AnswerWithQuestion[];
}

export interface AnswerWithQuestion extends Answer {
  question: Question;
}

export interface ScoringConfig {
  [questionNumber: number]: number;
}

export interface DashboardStats {
  total: number;
  submitted: number;
  in_progress: number;
  not_started: number;
  expired: number;
}
