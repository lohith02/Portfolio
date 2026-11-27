import React from "react";

export function LoaderOne() {
  return (
    <div className="flex items-center gap-2" role="status" aria-label="Loading">
      <div className="h-4 w-4 animate-bounce rounded-full border border-neutral-300 bg-gradient-to-b from-neutral-400 to-neutral-300 dark:border-neutral-600 dark:from-neutral-500 dark:to-neutral-400 [animation-delay:0ms]" />
      <div className="h-4 w-4 animate-bounce rounded-full border border-neutral-300 bg-gradient-to-b from-neutral-400 to-neutral-300 dark:border-neutral-600 dark:from-neutral-500 dark:to-neutral-400 [animation-delay:150ms]" />
      <div className="h-4 w-4 animate-bounce rounded-full border border-neutral-300 bg-gradient-to-b from-neutral-400 to-neutral-300 dark:border-neutral-600 dark:from-neutral-500 dark:to-neutral-400 [animation-delay:300ms]" />
    </div>
  );
}
