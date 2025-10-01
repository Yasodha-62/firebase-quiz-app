"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { List, ListChecks, AlarmClock, XCircle, ShieldAlert, Shuffle } from "lucide-react";
import { hasStudentSubmitted } from "@/lib/actions";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

function RulesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const name = searchParams.get("name") || "Student";
  const [alreadySubmitted, setAlreadySubmitted] = useState<boolean | null>(null);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);

  useEffect(() => {
    if (name) {
      hasStudentSubmitted(name).then(submitted => {
        setAlreadySubmitted(submitted);
      });
    }
  }, [name]);

  const handleStartExam = () => {
    document.documentElement.requestFullscreen().catch((err) => {
      // This can fail if not triggered by a user action, but it's fine for this use case.
      console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
    });
    router.push(`/exam?name=${encodeURIComponent(name)}&shuffled=${shuffleQuestions}`);
  };

  const rules = [
    { icon: List, text: "The exam consists of 30 multiple-choice questions." },
    { icon: AlarmClock, text: "You have 30 minutes to complete the exam." },
    { icon: ListChecks, text: "Your score will be calculated and shown immediately after submission." },
    { icon: XCircle, text: "Closing the browser tab or window will automatically end the exam." },
  ];
  
  const hasAttempted = alreadySubmitted === true;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
        <div className="flex items-center gap-4 mb-8">
            <AlarmClock className="h-12 w-12 text-primary" />
            <h1 className="text-5xl font-headline font-bold text-primary">QuizTime</h1>
        </div>
        <Card className="w-full max-w-2xl shadow-lg">
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Hello, {name}!</CardTitle>
                <CardDescription>Please read the rules carefully before you begin.</CardDescription>
            </CardHeader>
            <CardContent>
                {hasAttempted && (
                  <Alert variant="destructive" className="mb-6">
                    <ShieldAlert className="h-4 w-4" />
                    <AlertTitle>Already Attempted!</AlertTitle>
                    <AlertDescription>
                      Our records show you have already completed this exam. You cannot take it again.
                    </AlertDescription>
                  </Alert>
                )}
                <ul className="space-y-4">
                    {rules.map((rule, index) => (
                        <li key={index} className="flex items-start gap-4">
                            <rule.icon className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                            <span>{rule.text}</span>
                        </li>
                    ))}
                </ul>
                 <div className="flex items-center justify-between mt-6 p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                        <Shuffle className="h-6 w-6 text-primary" />
                        <Label htmlFor="shuffle-switch" className="text-base">
                            Shuffle Questions & Options
                        </Label>
                    </div>
                    <Switch
                        id="shuffle-switch"
                        checked={shuffleQuestions}
                        onCheckedChange={setShuffleQuestions}
                        disabled={hasAttempted}
                    />
                </div>
            </CardContent>
            <CardFooter>
                <Button onClick={handleStartExam} className="w-full font-headline" disabled={alreadySubmitted !== false}>
                    {hasAttempted ? 'Exam Already Taken' : (alreadySubmitted === null ? 'Checking...' : 'Start Exam')}
                </Button>
            </CardFooter>
        </Card>
    </main>
  );
}


export default function RulesPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <RulesContent />
    </Suspense>
  )
}
