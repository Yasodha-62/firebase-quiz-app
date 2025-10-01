"use client";

import type { ExamResult } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { format } from 'date-fns';

function formatTime(seconds: number) {
    if (typeof seconds !== 'number' || isNaN(seconds)) return '0s';
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
}

export default function ExportButton({ results }: { results: ExamResult[] }) {

  const handleExport = () => {
    const headers = [
      "Rank",
      "Student Name",
      "Score",
      "Total Questions",
      "Percentage",
      "Time Taken (s)",
      "Formatted Time",
      "Status",
      "Date Submitted",
      "Termination Reason"
    ];

    const csvRows = [headers.join(',')];

    results.forEach((result, index) => {
      const percentage = Math.round((result.score / result.totalQuestions) * 100);
      const status = percentage >= 50 ? 'Passed' : 'Failed';
      
      const row = [
        index + 1,
        `"${result.studentName.replace(/"/g, '""')}"`,
        result.score,
        result.totalQuestions,
        percentage,
        result.timeTaken,
        formatTime(result.timeTaken),
        status,
        `"${format(new Date(result.submittedAt), "yyyy-MM-dd HH:mm:ss")}"`,
        `"${result.terminationReason || ''}"`,
      ];
      csvRows.push(row.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `QuizTime_Results_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Button onClick={handleExport} variant="outline" disabled={results.length === 0}>
      <Download className="mr-2 h-4 w-4" />
      Export CSV
    </Button>
  );
}
