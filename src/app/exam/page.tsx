"use client";

import { Suspense, useState, useEffect, useCallback, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { questionBank } from '@/lib/questions';
import type { Question, ShuffledQuestion } from '@/lib/types';
import { submitExam } from '@/lib/actions';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Loader2, AlarmClock, ShieldAlert } from 'lucide-react';

const EXAM_DURATION = 30 * 60; // 30 minutes in seconds

// Fisher-Yates shuffle
function shuffle<T>(array: T[]): T[] {
    let currentIndex = array.length, randomIndex;
    const newArray = [...array];

    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        [newArray[currentIndex], newArray[randomIndex]] = [
            newArray[randomIndex], newArray[currentIndex]];
    }

    return newArray;
}


function ExamComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const studentName = searchParams.get("name") || "Student";
  const isShuffled = searchParams.get("shuffled") === "true";

  const [questions, setQuestions] = useState<ShuffledQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION);
  const [isSubmitting, startTransition] = useTransition();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [terminationReason, setTerminationReason] = useState<string | null>(null);
  
  const [timePerQuestion, setTimePerQuestion] = useState<{ [key: number]: number }>({});
  const [questionStartTime, setQuestionStartTime] = useState(0);

  useEffect(() => {
    let examQuestions: ShuffledQuestion[];
    if (isShuffled) {
        const shuffledBank = shuffle(questionBank);
        examQuestions = shuffledBank.map(q => {
            const optionsWithOriginalIndex = q.options.map((opt, idx) => ({ text: opt, originalIndex: idx }));
            const shuffledOptions = shuffle(optionsWithOriginalIndex);
            return {
                ...q,
                shuffledOptions: shuffledOptions.map(opt => opt.text),
                optionMap: shuffledOptions.map(opt => opt.originalIndex),
            };
        });
    } else {
        examQuestions = questionBank.map(q => ({
            ...q,
            shuffledOptions: q.options,
            optionMap: q.options.map((_, idx) => idx),
        }));
    }
    setQuestions(examQuestions);
    setQuestionStartTime(Date.now());
}, [isShuffled]);


  const currentQuestion: ShuffledQuestion | undefined = questions[currentQuestionIndex];
  const progress = currentQuestion ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;

  const recordTimeSpent = useCallback(() => {
    if (!currentQuestion) return;
    const timeSpent = (Date.now() - questionStartTime) / 1000;
    const questionId = currentQuestion.id;
    setTimePerQuestion(prev => ({
      ...prev,
      [questionId]: (prev[questionId] || 0) + timeSpent
    }));
    setQuestionStartTime(Date.now());
  }, [questionStartTime, currentQuestion]);
  
  const goToNextQuestion = useCallback(() => {
    recordTimeSpent();
    if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
    }
  }, [recordTimeSpent, currentQuestionIndex, questions.length]);

  const handleFinalSubmit = useCallback((reason?: string) => {
    if (isSubmitting) return;
    recordTimeSpent();

    startTransition(async () => {
        const finalTimePerQuestion = { ...timePerQuestion };
         if (currentQuestion) {
            const timeSpent = (Date.now() - questionStartTime) / 1000;
            finalTimePerQuestion[currentQuestion.id] = (finalTimePerQuestion[currentQuestion.id] || 0) + timeSpent;
        }

      const timeTaken = EXAM_DURATION - timeLeft;
      const { resultId } = await submitExam(studentName, answers, timeTaken, finalTimePerQuestion, reason);
      router.push(`/results/${resultId}`);
    });
  }, [studentName, answers, timeLeft, isSubmitting, recordTimeSpent, timePerQuestion, router, currentQuestion, questionStartTime]);

  useEffect(() => {
    if (terminationReason) {
      handleFinalSubmit(terminationReason);
    }
  }, [terminationReason, handleFinalSubmit]);

  // Timer effect
  useEffect(() => {
    if (terminationReason || questions.length === 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime <= 1) {
          clearInterval(timer);
          setTerminationReason('Time expired');
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [terminationReason, questions.length]);

  // Malpractice detection effects
  useEffect(() => {
    const terminate = (reason: string) => {
        if (terminationReason) return; // Prevent multiple terminations
        setTerminationReason(reason);
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        terminate('Switched tabs/apps');
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        terminate('Exited fullscreen mode');
      }
    };
    
    const handleCopyPaste = (e: ClipboardEvent) => {
        e.preventDefault();
        terminate(`Attempted to ${e.type}`);
    };
    
    const handleBlur = () => {
        // This can sometimes trigger on brief focus losses, so we check visibility too
        setTimeout(() => {
            if (document.visibilityState === 'hidden' || !document.fullscreenElement) {
                terminate('Window lost focus');
            }
        }, 300);
    }

    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('copy', handleCopyPaste);
    document.addEventListener('paste', handleCopyPaste);

    // Prevent context menu
    const preventContextMenu = (e: MouseEvent) => e.preventDefault();
    document.addEventListener('contextmenu', preventContextMenu);

    return () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('copy', handleCopyPaste);
      document.removeEventListener('paste', handleCopyPaste);
      document.removeEventListener('contextmenu', preventContextMenu);
    };
  }, [terminationReason]);

  const handleAnswerChange = (questionId: number, shuffledOptionIndex: number) => {
    if (!currentQuestion) return;
    const originalOptionIndex = currentQuestion.optionMap[shuffledOptionIndex];
    setAnswers(prev => ({ ...prev, [questionId]: originalOptionIndex }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };
  
  const isCurrentQuestionAnswered = currentQuestion ? answers[currentQuestion.id] !== undefined : false;

  if (terminationReason) {
    return (
        <div className="flex flex-col min-h-screen bg-background items-center justify-center p-4 text-center">
            <ShieldAlert className="h-16 w-16 text-destructive mb-4" />
            <h1 className="text-3xl font-headline font-bold text-destructive mb-2">Exam Terminated</h1>
            <p className="text-lg text-muted-foreground mb-4">Reason: {terminationReason}.</p>
            <p className="text-lg">Your progress has been submitted.</p>
            <p className="text-muted-foreground mt-2">Redirecting to results...</p>
        </div>
    );
  }

  if (questions.length === 0) {
      return (
          <div className="flex min-h-screen items-center justify-center">
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
          </div>
      )
  }
  
  const selectedShuffledIndex = currentQuestion && answers[currentQuestion.id] !== undefined
    ? currentQuestion.optionMap.indexOf(answers[currentQuestion.id])
    : -1;

  return (
    <div className="flex flex-col min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <header className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
            <AlarmClock className="h-8 w-8 text-primary" />
            <span className="font-headline text-2xl text-primary font-bold">QuizTime</span>
        </div>
        <div className="flex items-center gap-4">
            <span className="font-mono text-xl p-2 rounded-md bg-card border">{formatTime(timeLeft)}</span>
            <span className="hidden sm:block text-muted-foreground">{studentName}</span>
        </div>
      </header>

      <Progress value={progress} className="w-full mb-6" />

      <main className="flex-grow flex items-center justify-center">
        <Card className="w-full max-w-4xl shadow-xl">
          <CardHeader>
            <CardDescription>Question {currentQuestionIndex + 1} of {questions.length}</CardDescription>
            <CardTitle className="font-headline text-2xl !mt-2">{currentQuestion.question}</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={selectedShuffledIndex !== -1 ? selectedShuffledIndex.toString() : undefined}
              onValueChange={(value) => handleAnswerChange(currentQuestion.id, parseInt(value))}
              className="space-y-4"
              key={currentQuestion.id}
            >
              {currentQuestion.shuffledOptions.map((option, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 border rounded-lg has-[:checked]:bg-accent has-[:checked]:border-primary transition-all cursor-pointer">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="text-base flex-1 cursor-pointer">{option}</Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
          <CardFooter className="flex justify-end">
            {currentQuestionIndex < questions.length - 1 ? (
              <Button onClick={goToNextQuestion} disabled={!isCurrentQuestionAnswered} className="font-headline">
                Confirm & Next
              </Button>
            ) : (
              <Button onClick={() => setShowConfirmDialog(true)} disabled={!isCurrentQuestionAnswered || isSubmitting} className="bg-green-600 hover:bg-green-700 font-headline text-primary-foreground">
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Submit Exam"}
              </Button>
            )}
          </CardFooter>
        </Card>
      </main>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to submit?</AlertDialogTitle>
            <AlertDialogDescription>
              You have answered all the questions. You cannot go back after this point.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
             <Button variant="ghost" onClick={() => setShowConfirmDialog(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <AlertDialogAction onClick={() => handleFinalSubmit()} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : "Yes, Submit"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function ExamPage() {
    return (
      <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div>}>
        <ExamComponent />
      </Suspense>
    )
}