import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { QuizSession, AnswerWithQuestion } from '@/types';
import { QUIZ_TITLE, QUIZ_SUBTITLE } from '@/data/quiz-config';

// ----------------------------------------------------------------------
// Export 1: generateStudentPdf (Detail 1 Siswa)
// ----------------------------------------------------------------------
export function generateStudentPdf(
  session: QuizSession,
  answers: AnswerWithQuestion[],
  totalScore: number,
  maxScore: number,
  corrections: Record<string, { score: string; feedback: string }>
) {
  const doc = new jsPDF();

  // Typography Settings
  const marginX = 14;
  let cursorY = 20;

  // Header Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('ASESMEN INFORMATIKA', marginX, cursorY);
  cursorY += 8;

  // Header Subtitle
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  const splitTitle = doc.splitTextToSize(QUIZ_SUBTITLE, 180);
  doc.text(splitTitle, marginX, cursorY);
  cursorY += 8 * splitTitle.length;

  doc.setLineWidth(0.5);
  doc.line(marginX, cursorY, 196, cursorY);
  cursorY += 10;

  // Student Info
  const formatTimeStr = (iso: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const statusText =
    session.status === 'submitted'
      ? 'Telah Dikumpulkan'
      : session.status === 'expired'
      ? 'Waktu Habis (Auto Submit)'
      : 'Sedang Dikerjakan';

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Nama Lengkap: ${session.alias}`, marginX, cursorY);
  cursorY += 6;
  doc.setFont('helvetica', 'normal');
  doc.text(`Status: ${statusText}`, marginX, cursorY);
  cursorY += 6;
  doc.text(`Waktu Mulai: ${formatTimeStr(session.started_at)}`, marginX, cursorY);
  cursorY += 6;
  doc.text(`Waktu Selesai: ${formatTimeStr(session.submitted_at || session.deadline_at)}`, marginX, cursorY);
  cursorY += 10;

  // Total Score Card
  doc.setFillColor(240, 248, 255); // light blue
  doc.rect(marginX, cursorY, 182, 16, 'F');
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total Nilai: ${totalScore} / ${maxScore}`, marginX + 5, cursorY + 11);
  cursorY += 25;

  // Answers Detail
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Detail Jawaban', marginX, cursorY);
  cursorY += 8;

  answers.forEach((ans) => {
    const q = ans.question;
    const score = corrections[ans.id]?.score || '0';
    const feedback = corrections[ans.id]?.feedback || '-';

    // Page break if needed
    if (cursorY > 260) {
      doc.addPage();
      cursorY = 20;
    }

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Soal ${q.question_number} (Nilai: ${score}/${q.points})`, marginX, cursorY);
    cursorY += 6;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    // Question Text
    const splitQuestion = doc.splitTextToSize(`Pertanyaan: ${q.question_text}`, 180);
    doc.text(splitQuestion, marginX, cursorY);
    cursorY += 5 * splitQuestion.length + 2;

    // Student Answer
    let studentAnsText = '';
    if (q.question_type === 'text') {
      studentAnsText = ans.answer_text || 'Tidak dijawab';
    } else {
      if (ans.answer_json) {
        studentAnsText = Object.entries(ans.answer_json)
          .map(([key, val]) => {
            const optText = q.options?.find(o => o.id === key)?.text || key;
            return `- ${optText}:\n  Jawaban: ${val}`;
          })
          .join('\n');
      } else {
        studentAnsText = 'Tidak dijawab';
      }
    }

    doc.setFont('helvetica', 'bold');
    doc.text('Jawaban:', marginX, cursorY);
    cursorY += 5;
    doc.setFont('helvetica', 'normal');
    
    const splitAnswer = doc.splitTextToSize(studentAnsText, 175);
    doc.text(splitAnswer, marginX + 5, cursorY);
    cursorY += 5 * splitAnswer.length + 4;

    // Feedback
    doc.setFont('helvetica', 'bold');
    doc.text('Feedback:', marginX, cursorY);
    cursorY += 5;
    doc.setFont('helvetica', 'italic');
    const splitFeedback = doc.splitTextToSize(feedback, 175);
    doc.text(splitFeedback, marginX + 5, cursorY);
    cursorY += 5 * splitFeedback.length + 10;
  });

  doc.save(`Hasil_Asesmen_${session.alias}_${new Date().toISOString().slice(0, 10)}.pdf`);
}

// ----------------------------------------------------------------------
// Export 2: generateAllStudentsPdf (Rekap Semua Siswa)
// ----------------------------------------------------------------------
export function generateAllStudentsPdf(sessions: (QuizSession & { total_score: number | null })[]) {
  const doc = new jsPDF();

  const marginX = 14;
  let cursorY = 20;

  // Header Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('REKAP HASIL ASESMEN INFORMATIKA', marginX, cursorY);
  cursorY += 8;

  // Header Subtitle
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Tanggal Unduh: ${new Date().toLocaleDateString('id-ID')} | Total Peserta: ${sessions.length}`, marginX, cursorY);
  cursorY += 10;

  const formatTimeStr = (iso: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  const tableData = sessions.map((s, idx) => [
    idx + 1,
    s.alias,
    s.status === 'submitted' ? 'Submitted' : s.status === 'expired' ? 'Expired' : 'In Progress',
    formatTimeStr(s.started_at),
    formatTimeStr(s.submitted_at || s.deadline_at),
    s.total_score !== null ? s.total_score : '-',
  ]);

  autoTable(doc, {
    startY: cursorY,
    head: [['No', 'Alias', 'Status', 'Waktu Mulai', 'Waktu Selesai', 'Score']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [79, 107, 237] }, // primary-500
    styles: { fontSize: 9, font: 'helvetica' },
  });

  doc.save(`Rekap_Asesmen_Semua_Siswa_${new Date().toISOString().slice(0, 10)}.pdf`);
}
