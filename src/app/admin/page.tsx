import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from '@/components/ui/button';
import { ArrowLeft, AlarmClock, Trophy, Eye, Timer, HelpCircle, ShieldAlert, Clock } from 'lucide-react';
import type { ExamResult } from '@/lib/types';
import { format } from 'date-fns';
import DeleteResultButton from './DeleteResultButton';
import { questionBank } from '@/lib/questions';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import ExportButton from './ExportButton';

// In a real app, you would fetch this from a database like Firestore
async function getAllResults(): Promise<ExamResult[]> {
  // @ts-ignore
  const resultsStore = global.examResults as Map<string, ExamResult> | undefined;
  if (!resultsStore) return [];
  // sort by score desc, then timeTaken asc
  return Array.from(resultsStore.values()).sort((a,b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.timeTaken - b.timeTaken;
  });
}

function formatTime(seconds: number) {
  if (typeof seconds !== 'number' || isNaN(seconds)) return '0s';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

type QuestionAnalytics = {
  questionId: number;
  questionText: string;
  correct: number;
  incorrect: number;
  total: number;
};

type TimeAnalytics = {
  questionId: number;
  questionText: string;
  avgTime: number;
};

export default async function AdminDashboard() {
  const results = await getAllResults();

  let toppers: ExamResult[] = [];
  if (results.length > 0) {
    const maxScore = results[0].score;
    toppers = results.filter(r => r.score === maxScore);
  }

  const questionAnalytics: QuestionAnalytics[] = questionBank.map(q => {
    let correct = 0;
    let incorrect = 0;
    results.forEach(result => {
      const studentAnswer = result.answers.find(a => a.questionId === q.id);
      if (studentAnswer) {
        if (studentAnswer.isCorrect) {
          correct++;
        } else {
          incorrect++;
        }
      }
    });
    return {
      questionId: q.id,
      questionText: q.question,
      correct,
      incorrect,
      total: correct + incorrect
    };
  });

  const timeAnalytics: TimeAnalytics[] = questionBank.map(q => {
    let totalTime = 0;
    let submissionCount = 0;
    results.forEach(result => {
      if (result.timePerQuestion && result.timePerQuestion[q.id] !== undefined) {
        totalTime += result.timePerQuestion[q.id];
        submissionCount++;
      }
    });
    return {
      questionId: q.id,
      questionText: q.question,
      avgTime: submissionCount > 0 ? totalTime / submissionCount : 0
    };
  });
  
  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <header className="flex items-center justify-between max-w-7xl mx-auto mb-8">
        <div className="flex items-center gap-4">
          <AlarmClock className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-headline font-bold">Admin Dashboard</h1>
        </div>
        <div className="flex items-center gap-2">
            <ExportButton results={results} />
            <Link href="/">
                <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Home</Button>
            </Link>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto">
        {toppers.length > 0 && (
          <Card className="mb-8 bg-amber-50 border-amber-200">
            <CardHeader className="flex-row items-center gap-4">
              <Trophy className="h-10 w-10 text-amber-500" />
              <div>
                <CardTitle className="font-headline text-2xl text-amber-800">Top Performer(s)</CardTitle>
                <CardDescription className="text-amber-700">Congratulations to our topper(s)!</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                {toppers.map(topper => (
                  <div key={topper.id} className="p-4 rounded-lg bg-white border flex-1 min-w-[200px]">
                    <p className="text-lg font-bold text-primary">{topper.studentName}</p>
                    <p className="text-sm text-muted-foreground">Score: {topper.score} / {topper.totalQuestions}</p>
                     <p className="text-sm text-muted-foreground flex items-center gap-1"><Timer className="h-4 w-4"/> {formatTime(topper.timeTaken)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Leaderboard</CardTitle>
              <CardDescription>
                {results.length > 0 ? `A ranked list of all exam results.` : 'No students have submitted an exam yet.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md">
                <TooltipProvider>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center w-[80px]">Rank</TableHead>
                        <TableHead>Student Name</TableHead>
                        <TableHead className="text-center">Score</TableHead>
                        <TableHead className="text-center">Time Taken</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead>Date Submitted</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="h-24 text-center">
                            No results found.
                          </TableCell>
                        </TableRow>
                      ) : (
                        results.map((result, index) => {
                          const percentage = Math.round((result.score / result.totalQuestions) * 100);
                          return (
                            <TableRow key={result.id}>
                              <TableCell className="text-center font-bold text-lg">{index + 1}</TableCell>
                              <TableCell className="font-medium flex items-center gap-2">
                                {result.studentName}
                                {result.terminationReason && (
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <ShieldAlert className="h-4 w-4 text-destructive" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Terminated: {result.terminationReason}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                              </TableCell>
                              <TableCell className="text-center">{result.score} / {result.totalQuestions}</TableCell>
                              <TableCell className="text-center">{formatTime(result.timeTaken)}</TableCell>
                              <TableCell className="text-center">
                                <Badge variant={percentage >= 50 ? 'default' : 'destructive'} className={percentage >= 50 ? 'bg-green-600 text-primary-foreground hover:bg-green-700' : ''}>
                                  {percentage >= 50 ? 'Passed' : 'Failed'}
                                </Badge>
                              </TableCell>
                              <TableCell>{format(new Date(result.submittedAt), "PPP p")}</TableCell>
                              <TableCell className="text-right flex justify-end gap-2">
                                <Link href={`/admin/results/${result.id}`}>
                                  <Button variant="outline" size="sm">
                                    <Eye className="mr-2 h-4 w-4" />
                                    View
                                  </Button>
                                </Link>
                                <DeleteResultButton resultId={result.id} />
                              </TableCell>
                            </TableRow>
                          )
                        })
                      )}
                    </TableBody>
                  </Table>
                </TooltipProvider>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><HelpCircle /> Question Analytics</CardTitle>
                <CardDescription>Performance breakdown for each question.</CardDescription>
              </CardHeader>
              <CardContent>
                {questionAnalytics.every(q => q.total === 0) ? (
                  <div className="text-center text-muted-foreground py-8">No data to analyze yet.</div>
                ) : (
                  <div className="space-y-6">
                    {questionAnalytics.map((q, index) => {
                      const successRate = q.total > 0 ? (q.correct / q.total) * 100 : 0;
                      return (
                        <div key={q.questionId}>
                          <p className="text-sm font-medium truncate mb-2" title={q.questionText}>
                            Q{index + 1}: {q.questionText}
                          </p>
                          <Progress value={successRate} className="h-2 mb-2" />
                          <div className="flex justify-between items-center text-xs text-muted-foreground">
                            <span className="text-green-600 font-medium">{q.correct} Correct</span>
                            <span>{Math.round(successRate)}% Success</span>
                            <span className="text-red-600 font-medium">{q.incorrect} Incorrect</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Clock /> Time Analytics</CardTitle>
                <CardDescription>Average time spent per question.</CardDescription>
              </CardHeader>
              <CardContent>
                 {results.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">No data to analyze yet.</div>
                 ) : (
                    <div className="space-y-4">
                      {timeAnalytics.map((q, index) => (
                        <div key={q.questionId} className="flex justify-between items-center text-sm">
                          <p className="truncate pr-4" title={q.questionText}>Q{index+1}: {q.questionText}</p>
                          <Badge variant="secondary" className="flex-shrink-0">{formatTime(q.avgTime)}</Badge>
                        </div>
                      ))}
                    </div>
                 )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
