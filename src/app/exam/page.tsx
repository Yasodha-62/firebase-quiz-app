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
import { Loader2, AlarmClock, ShieldAlert, Check } from 'lucide-react';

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
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [confirmedAnswers, setConfirmedAnswers] = useState<Set<number>>(new Set());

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
}, [isShuffled]);


  const currentQuestion: ShuffledQuestion | undefined = questions[currentQuestionIndex];
  const progress = currentQuestion ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;
  const isCurrentQuestionAnswered = currentQuestion ? answers[currentQuestion.id] !== undefined : false;
  const isCurrentQuestionConfirmed = currentQuestion ? confirmedAnswers.has(currentQuestion.id) : false;

  const recordTimeSpent = useCallback(() => {
    if (!currentQuestion) return;
    const timeSpent = (Date.now() - questionStartTime) / 1000;
    const questionId = currentQuestion.id;
    setTimePerQuestion(prev => ({
      ...prev,
      [questionId]: (prev[questionId] || 0) + timeSpent
    }));
    setQuestionStartTime(Date.now());
  }, [questionStartTime, currentQuestionIndex, currentQuestion]);

  const handleFinalSubmit = useCallback((reason?: string) => {
    if (isSubmitting) return;
    recordTimeSpent();
    const timeTaken = EXAM_DURATION - timeLeft;
    startTransition(async () => {
      // The time recording is slightly delayed, so we wait just a moment
      setTimeout(async () => {
        await submitExam(studentName, answers, timeTaken, timePerQuestion, reason);
      }, 100);
    });
  }, [studentName, answers, timeLeft, isSubmitting, recordTimeSpent, timePerQuestion]);

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime <= 1) {
          clearInterval(timer);
          handleFinalSubmit('Time expired');
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [handleFinalSubmit]);

  // Malpractice detection effects
  useEffect(() => {
    const terminate = (reason: string) => {
        if (terminationReason) return; // Prevent multiple terminations
        setTerminationReason(reason);
        setTimeout(() => handleFinalSubmit(reason), 3000);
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
        if (document.visibilityState === 'hidden') {
            terminate('Window lost focus');
        }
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
  }, [handleFinalSubmit, terminationReason]);

  const handleAnswerChange = (questionId: number, shuffledOptionIndex: number) => {
    if (isCurrentQuestionConfirmed) return;
    if (!currentQuestion) return;
    const originalOptionIndex = currentQuestion.optionMap[shuffledOptionIndex];
    setAnswers(prev => ({ ...prev, [questionId]: originalOptionIndex }));
  };

  const confirmAndNext = () => {
    if (!currentQuestion || !isCurrentQuestionAnswered || isCurrentQuestionConfirmed) return;

    recordTimeSpent();
    setConfirmedAnswers(prev => new Set(prev).add(currentQuestion.id));

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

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
              disabled={isCurrentQuestionConfirmed}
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
            {currentQuestionIndex === questions.length - 1 ? (
                isCurrentQuestionConfirmed ? (
                    <Button onClick={() => setShowConfirmDialog(true)} disabled={isSubmitting} className="bg-green-600 hover:bg-green-700 font-headline text-primary-foreground">
                        {isSubmitting ? <Loader2 className="animate-spin" /> : "Submit Exam"}
                    </Button>
                ) : (
                    <Button onClick={confirmAndNext} disabled={!isCurrentQuestionAnswered || isSubmitting}>
                        <Check className="mr-2 h-4 w-4" /> Confirm
                    </Button>
                )
            ) : (
                <Button onClick={confirmAndNext} disabled={!isCurrentQuestionAnswered || isCurrentQuestionConfirmed || isSubmitting}>
                    {isCurrentQuestionConfirmed ? 'Confirmed' : 'Confirm & Next'}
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
              You have confirmed all your answers. You cannot go back after this point.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => handleFinalSubmit()} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : "Yes, Submit"}
            </AlertDialogAction>
            <Button variant="ghost" onClick={() => setShowConfirmDialog(false)} disabled={isSubmitting}>
              Cancel
            </Button>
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
