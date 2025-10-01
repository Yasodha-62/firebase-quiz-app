export type Question = {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // index of the correct option
  explanation: string;
};

export type ShuffledQuestion = Question & {
    shuffledOptions: string[];
    optionMap: number[]; // maps shuffled option index to original option index
}

export type StudentAnswer = {
  questionId: number;
  answer: number | null; // index of selected option, null if not answered
  isCorrect: boolean;
};

export type ExamResult = {
  id: string;
  studentName: string;
  answers: StudentAnswer[];
  score: number;
  totalQuestions: number;
  submittedAt: Date;
  timeTaken: number; // in seconds
  terminationReason?: string;
  timePerQuestion: { [key: number]: number }; // in seconds
};
