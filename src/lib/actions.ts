'use server';

import { revalidatePath } from 'next/cache';
import { questionBank } from '@/lib/questions';
import type { StudentAnswer, ExamResult } from '@/lib/types';

// A simple in-memory store for this scaffold.
// THIS IS NOT SUITABLE FOR PRODUCTION as it's not persistent.
// In a real app, you would use a database like Firestore.
// @ts-ignore
if (!global.examResults) {
  // @ts-ignore
  global.examResults = new Map<string, ExamResult>();
}

interface AnswerPayload {
  [key: number]: number; // questionId: selectedOptionIndex
}

export async function submitExam(
  studentName: string, 
  answers: AnswerPayload, 
  timeTaken: number, 
  timePerQuestion: { [key: number]: number },
  terminationReason?: string
): Promise<{resultId: string}> {
  const studentAnswers: StudentAnswer[] = questionBank.map((q) => {
    const selectedAnswerIndex = answers[q.id];
    const isCorrect = selectedAnswerIndex === q.correctAnswer;
    return {
      questionId: q.id,
      answer: selectedAnswerIndex !== undefined ? selectedAnswerIndex : null,
      isCorrect: selectedAnswerIndex !== undefined ? isCorrect : false,
    };
  });

  const score = studentAnswers.filter((a) => a.isCorrect).length;
  const resultId = `res_${Date.now()}`;
  
  const result: ExamResult = {
    id: resultId,
    studentName,
    score,
    totalQuestions: questionBank.length,
    answers: studentAnswers,
    submittedAt: new Date(),
    timeTaken,
    terminationReason: terminationReason,
    timePerQuestion,
  };
  
  // @ts-ignore
  global.examResults.set(resultId, result);

  // Instead of redirecting, we return the ID so the client can navigate.
  return { resultId };
}

export async function hasStudentSubmitted(studentName: string): Promise<boolean> {
  // @ts-ignore
  const resultsStore = global.examResults as Map<string, ExamResult> | undefined;
  if (!resultsStore) return false;

  for (const result of resultsStore.values()) {
    if (result.studentName.toLowerCase() === studentName.toLowerCase()) {
      return true;
    }
  }
  return false;
}

export async function deleteExamResult(resultId: string) {
    // @ts-ignore
    const resultsStore = global.examResults as Map<string, ExamResult> | undefined;
    if (resultsStore?.has(resultId)) {
        resultsStore.delete(resultId);
        revalidatePath('/admin');
    }
}