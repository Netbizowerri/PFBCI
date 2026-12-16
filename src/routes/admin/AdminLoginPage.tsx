import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useAdminAuth } from '@/src/app/AdminAuthContext';
import { SITE_CONFIG } from '@/src/content/site';

const LOGO_URL = 'https://res.cloudinary.com/titznrnk/image/upload/v1797076167/PFBCUI.png';

export function Component() {
  const { isAuthenticated, login } = useAdminAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = `Admin Login | ${SITE_CONFIG.acronym}`;
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    const previousRobots = robotsMeta.getAttribute('content');
    robotsMeta.setAttribute('content', 'noindex,nofollow');
    return () => {
      if (previousRobots) {
        robotsMeta?.setAttribute('content', previousRobots);
      } else {
        robotsMeta?.remove();
      }
    };
  }, []);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setErrorMessage('');

    if (!identifier.trim() || !password) {
      setErrorMessage('Please enter your email or username and password.');
      return;
    }

    setSubmitting(true);
    const result = await login(identifier, password);
    setSubmitting(false);

    if (result.ok) {
      navigate('/admin', { replace: true });
    } else {
      setErrorMessage(result.message || 'Invalid login credentials.');
    }
  };

  return (
    <main className="min-h-dvh bg-[#F0F0F1] text-[#1D2327] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[380px]">
        {/* Institutional Header Mark */}
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src={LOGO_URL}
            alt={SITE_CONFIG.name}
            width={220}
            height={55}
            referrerPolicy="no-referrer"
            className="h-12 w-auto object-contain"
          />
          <h1 className="mt-3 text-base font-semibold text-[#1D2327]">
            Admin Portal Sign In
          </h1>
        </div>

        {/* Classic WordPress-style Login Card */}
        <div className="bg-white border border-[#C3C4C7] shadow-sm rounded-sm p-6 sm:p-7">
          {errorMessage ? (
            <div
              role="alert"
              className="mb-5 rounded-sm border border-[#D63638] bg-[#FCF0F1] px-3.5 py-3 text-xs text-[#1D2327] flex items-start gap-2.5"
            >
              <AlertCircle className="size-4 shrink-0 text-[#D63638] mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-identifier"
                className="block text-sm font-medium text-[#1D2327] mb-1.5"
              >
                Email Address or Username
              </label>
              <input
                id="admin-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter email or username"
                className="w-full rounded-sm border border-[#8C8F94] bg-white px-3 py-2.5 min-h-[44px] text-sm text-[#1D2327] placeholder:text-[#8C8F94] focus:border-[#2271B1] focus:outline-none focus:ring-1 focus:ring-[#2271B1]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#1D2327] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-sm border border-[#8C8F94] bg-white pl-3 pr-11 py-2.5 min-h-[44px] text-sm text-[#1D2327] placeholder:text-[#8C8F94] focus:border-[#2271B1] focus:outline-none focus:ring-1 focus:ring-[#2271B1]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center size-9 rounded-sm text-[#50575E] hover:text-[#2271B1] hover:bg-[#F6F7F7] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#2271B1] hover:bg-[#135E96] active:bg-[#0A4B78] text-white px-5 py-2.5 min-h-[44px] text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                <Lock className="size-4" aria-hidden="true" />
                <span>{submitting ? 'Signing In...' : 'Log In'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Back to Homepage Link */}
        <div className="mt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#50575E] hover:text-[#2271B1] transition-colors py-1.5"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to {SITE_CONFIG.shortName} Homepage</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

export default Component;
