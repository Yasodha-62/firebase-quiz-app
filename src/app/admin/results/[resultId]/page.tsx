import { redirect } from 'next/navigation';
import Link from 'next/link';
import { questionBank } from '@/lib/questions';
import type { ExamResult } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CheckCircle2, XCircle, HelpCircle, ArrowLeft, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// In a real app, you would fetch this from a database
async function getResult(resultId: string): Promise<ExamResult | undefined> {
  // @ts-ignore
  const resultsStore = global.examResults as Map<string, ExamResult> | undefined;
  if (!resultsStore) return undefined;
  return resultsStore.get(resultId);
}

export default async function AdminResultPage({ params }: { params: { resultId: string } }) {
  const result = await getResult(params.resultId);

  if (!result) {
    redirect('/admin');
  }

  const { studentName, score, totalQuestions, answers, terminationReason } = result;
  const percentage = Math.round((score / totalQuestions) * 100);

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 md:p-12">
      <header className="flex justify-between items-center mb-8 max-w-5xl mx-auto">
        <h1 className="text-2xl font-headline font-bold">Answer Sheet for {studentName}</h1>
        <Link href="/admin">
            <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Button>
        </Link>
      </header>

      <main className="max-w-5xl mx-auto">
        {terminationReason && (
             <Alert variant="destructive" className="mb-6">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Exam Terminated Due to Malpractice</AlertTitle>
                <AlertDescription>
                    Reason: <strong>{terminationReason}</strong>.
                </AlertDescription>
            </Alert>
        )}

        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Exam Summary</CardTitle>
            <CardDescription>A summary of {studentName}'s performance.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Score</p>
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

        <h2 className="text-2xl font-headline font-semibold mb-4">Detailed Answer Review</h2>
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
                      <p className="font-semibold w-32 shrink-0">Student's Answer:</p> 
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
            <Link href="/admin">
                <Button variant="outline" className="w-full font-headline">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </Button>
            </Link>
        </div>
      </main>
    </div>
  );
}
