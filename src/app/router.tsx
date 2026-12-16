import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from './RootLayout';
import { RouteErrorBoundary } from './RouteErrorBoundary';
import { RouteLoadingFallback } from '@/src/components/ui/RouteLoadingFallback';
import { Component as HomePage } from '@/src/routes/home/HomePage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorBoundary />,
    hydrateFallbackElement: <RouteLoadingFallback />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'about',
        lazy: () => import('@/src/routes/about/AboutPage'),
      },
      {
        path: 'president',
        lazy: () => import('@/src/routes/president/PresidentPage'),
      },
      {
        path: 'programs',
        lazy: () => import('@/src/routes/programs/ProgramsPage'),
      },
      {
        path: 'programs/:slug',
        lazy: () => import('@/src/routes/programs/ProgramDetailPage'),
      },
      {
        path: 'admissions',
        lazy: () => import('@/src/routes/admissions/AdmissionsPage'),
      },
      {
        path: 'apply',
        lazy: () => import('@/src/routes/apply/ApplyPage'),
      },
      {
        path: 'apply/success',
        lazy: () => import('@/src/routes/apply/ApplySuccessPage'),
      },
      {
        path: 'affiliations',
        lazy: () => import('@/src/routes/affiliations/AffiliationsPage'),
      },
      {
        path: 'honorary-awards',
        lazy: () => import('@/src/routes/honorary-awards/HonoraryAwardsPage'),
      },
      {
        path: 'fees-and-payment',
        lazy: () => import('@/src/routes/fees-and-payment/FeesAndPaymentPage'),
      },
      {
        path: 'online-learning',
        lazy: () => import('@/src/routes/online-learning/OnlineLearningPage'),
      },
      {
        path: 'videos',
        lazy: () => import('@/src/routes/videos/VideosPage'),
      },
      {
        path: 'gallery',
        lazy: () => import('@/src/routes/gallery/GalleryPage'),
      },
      {
        path: 'contact',
        lazy: () => import('@/src/routes/contact/ContactPage'),
      },
      {
        path: 'faq',
        lazy: () => import('@/src/routes/faq/FaqPage'),
      },
      {
        path: 'request-certificate',
        lazy: () => import('@/src/routes/request-certificate/RequestCertificatePage'),
      },
      {
        path: 'privacy',
        lazy: () => import('@/src/routes/legal/PrivacyPage'),
      },
      {
        path: 'terms',
        lazy: () => import('@/src/routes/legal/TermsPage'),
      },
      {
        path: '*',
        lazy: () => import('@/src/routes/not-found/NotFoundPage'),
      },
    ],
  },
  {
    path: '/adminlogin',
    errorElement: <RouteErrorBoundary />,
    lazy: () => import('@/src/routes/admin/AdminLoginPage'),
  },
  {
    path: '/admin',
    errorElement: <RouteErrorBoundary />,
    lazy: () => import('@/src/routes/admin/AdminDashboardPage'),
  },
]);
