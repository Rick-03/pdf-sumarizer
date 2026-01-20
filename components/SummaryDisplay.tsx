"use client";

import { Loader2 } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import { cn } from "@/lib/utils";

interface SummaryDisplayProps {
  summary: string;
  isLoading: boolean;
}

export default function SummaryDisplay({
  summary,
  isLoading,
}: SummaryDisplayProps) {
  if (!summary && !isLoading) {
    return null;
  }

  return (
    <div className="mt-10 animate-fade-in">
      <div className="bg-card border border-border rounded-lg p-6 shadow-lg">
        <h3 className="text-xl font-semibold mb-4 text-foreground">
          Summary
        </h3>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Analyzing your document...</p>
          </div>
        ) : (
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <p className="text-foreground whitespace-pre-wrap leading-relaxed">
              <ReactMarkdown>{summary}</ReactMarkdown>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
