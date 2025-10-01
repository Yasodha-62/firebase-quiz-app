import { redirect } from 'next/navigation';
import { questionBank } from '@/lib/questions';
import type { ExamResult } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { CheckCircle2, XCircle, HelpCircle, AlarmClock } from 'lucide-react';
import Link from 'next/link';

// In a real app, you would fetch this from a database
async function getResult(resultId: string): Promise<ExamResult | undefined> {
  // @ts-ignore
  const resultsStore = global.examResults as Map<string, ExamResult> | undefined;
  if (!resultsStore) return undefined;
  return resultsStore.get(resultId);
}

function ExitFullscreenButton() {
    'use client'
    const handleExit = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(err => console.error(err));
        }
    }
    return <Link href="/"><Button onClick={handleExit} className="w-full font-headline">Back to Home</Button></Link>
}

export default async function ResultPage({ params }: { params: { resultId: string } }) {
  const result = await getResult(params.resultId);

  if (!result) {
    redirect('/');
  }

  const { studentName, score, totalQuestions, answers } = result;
  const percentage = Math.round((score / totalQuestions) * 100);

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 md:p-12">
      <header className="flex justify-between items-center mb-8 max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
            <AlarmClock className="h-8 w-8 text-primary" />
            <span className="font-headline text-2xl text-primary font-bold">QuizTime</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto">
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Exam Results</CardTitle>
            <CardDescription>Well done, {studentName}!</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Your Score</p>
              <p className="text-4xl font-bold font-headline text-primary">{score} / {totalQuestions}</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Percentage</p>
              <p className="text-4xl font-bold font-headline text-primary">{percentage}%</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Result</p>
              <p className={`text-4xl font-bold font-headline ${percentage >= 50 ? 'text-green-600' : 'text-destructive'}`}>
                {percentage >= 50 ? 'Passed' : 'Failed'}
              </p>
            </div>
          </CardContent>
        </Card>

        <h2 className="text-2xl font-headline font-semibold mb-4">Answer Review</h2>
        <div className="space-y-6">
          {questionBank.map((question, index) => {
            const studentAnswer = answers.find(a => a.questionId === question.id);
            if (!studentAnswer) return null;

            const isCorrect = studentAnswer.isCorrect;
            const selectedOption = studentAnswer.answer !== null ? question.options[studentAnswer.answer] : "Not Answered";
            const correctOption = question.options[question.correctAnswer];

            return (
              <Card key={question.id} className={`overflow-hidden ${isCorrect ? 'border-green-300' : 'border-red-300'}`}>
                <CardHeader className="flex-row items-start gap-4">
                  {isCorrect ? (
                    <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                  ) : (
                    <XCircle className="h-6 w-6 text-destructive flex-shrink-0 mt-1" />
                  )}
                  <div>
                    <CardDescription>Question {index + 1}</CardDescription>
                    <CardTitle className="text-lg font-normal !mt-1">{question.question}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold w-32 shrink-0">Your Answer:</p> 
                      <p className={isCorrect ? 'text-green-700' : 'text-destructive'}>{selectedOption}</p>
                    </div>
                    {!isCorrect && (
                      <div className="flex items-center gap-2">
                        <p className="font-semibold w-32 shrink-0">Correct Answer:</p> 
                        <p className="text-green-700">{correctOption}</p>
                      </div>
                    )}
                  </div>
                  {!isCorrect && (
                    <>
                      <Separator className="my-4" />
                      <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                        <HelpCircle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-sm">Explanation</p>
                          <p className="text-sm text-muted-foreground">{question.explanation}</p>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
        <div className="mt-8">
            <ExitFullscreenButton />
        </div>
      </main>
    </div>
  );
}
