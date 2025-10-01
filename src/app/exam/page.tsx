"use client";

import { Suspense, useState, useEffect, useCallback, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { questionBank } from '@/lib/questions';
import type { Question } from '@/lib/types';
import { submitExam } from '@/lib/actions';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Loader2, AlarmClock } from 'lucide-react';

const EXAM_DURATION = 30 * 60; // 30 minutes in seconds

function ExamComponent() {
  const searchParams = useSearchParams();
  const studentName = searchParams.get("name") || "Student";

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION);
  const [isSubmitting, startTransition] = useTransition();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const currentQuestion: Question = questionBank[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questionBank.length) * 100;

  const handleFinalSubmit = useCallback(() => {
    const timeTaken = EXAM_DURATION - timeLeft;
    startTransition(async () => {
      await submitExam(studentName, answers, timeTaken);
    });
  }, [studentName, answers, timeLeft]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime <= 1) {
          clearInterval(timer);
          handleFinalSubmit();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [handleFinalSubmit]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const handleAnswerChange = (questionId: number, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const goToNext = () => {
    if (currentQuestionIndex < questionBank.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const goToPrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };
  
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
            <CardDescription>Question {currentQuestionIndex + 1} of {questionBank.length}</CardDescription>
            <CardTitle className="font-headline text-2xl !mt-2">{currentQuestion.question}</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={answers[currentQuestion.id]?.toString()}
              onValueChange={(value) => handleAnswerChange(currentQuestion.id, parseInt(value))}
              className="space-y-4"
            >
              {currentQuestion.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 border rounded-lg has-[:checked]:bg-accent has-[:checked]:border-primary transition-all cursor-pointer">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="text-base flex-1 cursor-pointer">{option}</Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={goToPrevious} disabled={currentQuestionIndex === 0 || isSubmitting}>Previous</Button>
            {currentQuestionIndex === questionBank.length - 1 ? (
              <Button onClick={() => setShowConfirmDialog(true)} disabled={isSubmitting} className="bg-green-600 hover:bg-green-700 font-headline text-primary-foreground">
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Submit Exam"}
              </Button>
            ) : (
              <Button onClick={goToNext} disabled={isSubmitting}>Next</Button>
            )}
          </CardFooter>
        </Card>
      </main>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to submit?</AlertDialogTitle>
            <AlertDialogDescription>
              You cannot change your answers after submitting. Please review your answers before proceeding.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleFinalSubmit} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : "Yes, Submit"}
            </AlertDialogAction>
            <Button variant="ghost" onClick={() => setShowConfirmDialog(false)} disabled={isSubmitting}>
              Go Back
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
