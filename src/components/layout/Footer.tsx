import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Globe } from 'lucide-react';
import { SITE_CONFIG } from '@/src/content/site';
import { ACTIVE_LEVELS } from '@/src/content/programs';
import { newsletterSchema } from '@/src/forms/schemas';
import { submitToFormspree } from '@/src/forms/formspree';
import { HeroPattern } from '@/src/components/ui/HeroPattern';

export function Footer() {
  const emailId = useId();
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleNewsletterSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'pending') return;

    const parsed = newsletterSchema.safeParse({ email, _gotcha: honeypot });
    if (!parsed.success) {
      setStatus('error');
      setFeedback(parsed.error.issues[0]?.message || 'Please enter a valid email address.');
      return;
    }

    setStatus('pending');
    setFeedback('');
    const result = await submitToFormspree(
      'newsletter',
      { email: parsed.data.email, _gotcha: parsed.data._gotcha },
      `Newsletter Signup: ${parsed.data.email}`,
      parsed.data.email,
    );

    if (result.ok) {
      setStatus('success');
      setFeedback('Subscribed to PFBCI admissions updates.');
      setEmail('');
    } else {
      setStatus('error');
      setFeedback(result.message);
    }
  };

  return (
    <footer className="relative overflow-hidden bg-[var(--color-bg-navy-deep)] text-[var(--color-ink-inverse)] border-t border-white/10">
      <HeroPattern tone="dark" />
      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Identity & Campus */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">
              {SITE_CONFIG.name}
            </h2>
            <p className="text-sm text-blue-100/80 leading-relaxed">
              {SITE_CONFIG.registration.summary} {SITE_CONFIG.accreditation.short}.
            </p>
            <div className="space-y-2.5 text-sm text-blue-100/85 pt-1">
              <p className="flex items-start gap-2.5">
                <MapPin className="size-4 shrink-0 text-red-400 mt-1" aria-hidden="true" />
                <span>{SITE_CONFIG.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-red-400" aria-hidden="true" />
                <a
                  href={`mailto:${SITE_CONFIG.contact.admissionsEmail}`}
                  className="hover:text-white underline-offset-4 hover:underline break-all"
                >
                  {SITE_CONFIG.contact.admissionsEmail}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-red-400" aria-hidden="true" />
                <a href={SITE_CONFIG.contact.phoneHref} className="hover:text-white">
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Globe className="size-4 shrink-0 text-red-400" aria-hidden="true" />
                <a
                  href={SITE_CONFIG.siteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline break-all"
                >
                  {SITE_CONFIG.websiteDisplay}
                </a>
              </p>
            </div>
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-200 mb-2">
                Follow Us
              </p>
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                {SITE_CONFIG.contact.socials.map((soc) => (
                  <li key={soc.href}>
                    <a
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-100/85 hover:text-white underline-offset-4 hover:underline transition-colors"
                    >
                      {soc.platform}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-blue-200 mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              {SITE_CONFIG.footerQuickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-blue-100/80 hover:text-white transition-colors inline-block py-0.5"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Study Levels */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-blue-200 mb-4">
              Programmes
            </h3>
            <ul className="space-y-2 text-sm">
              {ACTIVE_LEVELS.map((lvl) => (
                <li key={lvl.id}>
                  <Link
                    to={`/programs?level=${lvl.id}`}
                    className="text-blue-100/80 hover:text-white transition-colors inline-block py-0.5"
                  >
                    {lvl.label} ({lvl.durationLabel})
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-200 mb-2">
                Official Bank Account
              </p>
              <p className="text-xs text-blue-100/80">
                {SITE_CONFIG.bankDetails.bankName}
              </p>
              <p className="text-sm font-semibold text-white tabular-nums mt-0.5">
                {SITE_CONFIG.bankDetails.accountNumber}
              </p>
            </div>
          </div>

          {/* Column 4: Admissions Updates */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-blue-200 mb-4">
              Admissions Updates
            </h3>
            <p className="text-sm text-blue-100/80 mb-4 leading-relaxed">
              Receive intake dates and college announcements from the Admissions Office.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2.5" noValidate>
              <div aria-hidden="true" className="visually-hidden">
                <label htmlFor="footer-hp">Leave empty</label>
                <input
                  id="footer-hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor={emailId} className="visually-hidden">
                  Email address for admissions updates
                </label>
                <input
                  id={emailId}
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 min-h-[44px] text-sm text-white placeholder:text-blue-200/70 focus:bg-white/15"
                />
              </div>
              <button
                type="submit"
                disabled={status === 'pending'}
                className="w-full rounded-lg bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-4 py-2.5 min-h-[44px] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {status === 'pending' ? 'Subscribing...' : 'Subscribe'}
              </button>
              {feedback ? (
                <p
                  role="status"
                  className={`text-xs ${
                    status === 'success' ? 'text-emerald-300' : 'text-red-300'
                  }`}
                >
                  {feedback}
                </p>
              ) : null}
            </form>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-blue-100/70">
          <div className="space-y-1.5">
            <p>
              © {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved. {SITE_CONFIG.registration.number}.
            </p>
            <p>
              Project orchestrated by{' '}
              <span className="font-semibold text-blue-100/90">
                {SITE_CONFIG.credits.orchestratedBy}
              </span>
              <span aria-hidden="true" className="px-1.5 text-blue-200/50">
                ·
              </span>
              {SITE_CONFIG.credits.role}
              <span aria-hidden="true" className="px-1.5 text-blue-200/50">
                ·
              </span>
              {SITE_CONFIG.credits.studio}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms of Use
            </Link>
            <Link to="/apply" className="text-red-300 hover:text-white font-medium transition-colors">
              Apply Online
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
