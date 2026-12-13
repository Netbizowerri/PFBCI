import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { router } from '@/src/app/router';

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16 space-y-4"
    >
      <div className="h-8 w-64 rounded-lg bg-[var(--color-bg-subtle)] animate-pulse" />
      <div className="h-4 w-full max-w-xl rounded bg-[var(--color-bg-subtle)] animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
        <div className="h-44 rounded-xl bg-white border border-[var(--color-border)] animate-pulse" />
        <div className="h-44 rounded-xl bg-white border border-[var(--color-border)] animate-pulse" />
        <div className="h-44 rounded-xl bg-white border border-[var(--color-border)] animate-pulse" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<RouteLoadingFallback />}>
        <RouterProvider router={router} />
      </Suspense>
    </MotionConfig>
  );
}
