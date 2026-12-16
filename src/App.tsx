import { Component, Suspense, type ReactNode } from 'react';
import { RouterProvider } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { router } from '@/src/app/router';
import { AdminAuthProvider } from '@/src/app/AdminAuthContext';
import { RouteLoadingFallback } from '@/src/components/ui/RouteLoadingFallback';

interface RootErrorBoundaryState {
  hasError: boolean;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, RootErrorBoundaryState> {
  state: RootErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): RootErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-dvh flex items-center justify-center bg-[#F4F8FF] px-4 py-16 text-center text-[#0F172A]">
          <div className="max-w-md rounded-2xl bg-white border border-blue-100 p-8 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#DC2626]">
              Pillars of Fire Bible College International
            </p>
            <h1 className="mt-2 text-2xl font-bold">Unable to Display Page</h1>
            <p className="mt-3 text-sm text-[#475569] leading-relaxed">
              An unexpected display issue occurred. Please reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white px-5 py-2.5 min-h-[44px] text-sm font-semibold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <RootErrorBoundary>
      <AdminAuthProvider>
        <MotionConfig reducedMotion="user">
          <Suspense fallback={<RouteLoadingFallback />}>
            <RouterProvider router={router} />
          </Suspense>
        </MotionConfig>
      </AdminAuthProvider>
    </RootErrorBoundary>
  );
}
