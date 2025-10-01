"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AlarmClock } from "lucide-react";

export default function Home() {
  const [name, setName] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      router.push(`/rules?name=${encodeURIComponent(name.trim())}`);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <div className="flex items-center gap-4 mb-8">
        <AlarmClock className="h-12 w-12 text-primary" />
        <h1 className="text-5xl font-headline font-bold text-primary">QuizTime</h1>
      </div>
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Welcome, Student!</CardTitle>
          <CardDescription>Please enter your name to begin the exam.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent>
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g., Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  aria-label="Enter your full name"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full font-headline" disabled={!name.trim()}>
              Ready to Write Exam
            </Button>
          </CardFooter>
        </form>
      </Card>
      <div className="absolute bottom-4 text-center text-sm text-muted-foreground">
        <a href="/admin" className="underline">Admin Dashboard</a>
      </div>
    </main>
  );
}
