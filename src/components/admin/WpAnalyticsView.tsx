import { useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  FileText,
  GraduationCap,
  Mail,
  Monitor,
  Smartphone,
  Tablet,
  Users,
  Wallet,
} from 'lucide-react';
import { formatNGN } from '@/src/lib/format';
import type { AdminSection, OverviewResponse } from './types';

interface WpAnalyticsViewProps {
  overview: OverviewResponse | null;
  loading: boolean;
  onNavigate: (section: AdminSection) => void;
}

export function WpAnalyticsView({ overview, loading, onNavigate }: WpAnalyticsViewProps) {
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);

  if (loading && !overview) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-24 bg-white border border-[#C3C4C7] rounded-sm animate-pulse" />
          ))}
        </div>
        <div className="h-72 bg-white border border-[#C3C4C7] rounded-sm animate-pulse" />
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="bg-white border border-[#C3C4C7] rounded-sm p-6 text-sm text-[#50575E]">
        Analytics data could not be loaded yet. Click Refresh to retry.
      </div>
    );
  }

  const { metrics, dailySeries, topPages, deviceCounts, topPrograms, formsByType, recentSubmissions, recentEmails } = overview;

  const maxDailyViews = Math.max(1, ...dailySeries.map((d) => d.pageViews));
  const totalDevices = Math.max(1, deviceCounts.desktop + deviceCounts.mobile + deviceCounts.tablet);
  const hoveredDay = hoveredDayIndex !== null ? dailySeries[hoveredDayIndex] : null;

  const kpis = [
    {
      label: 'Total Page Views',
      value: metrics.totalPageViews.toLocaleString(),
      sub: `${metrics.uniqueVisitors.toLocaleString()} unique sessions`,
      icon: Eye,
      action: null as AdminSection | null,
    },
    {
      label: 'Student Applications',
      value: metrics.totalApplications.toLocaleString(),
      sub: `${metrics.pendingApprovals} awaiting approval · ${metrics.approvedApplications} approved`,
      icon: GraduationCap,
      action: 'applications' as AdminSection,
    },
    {
      label: 'Paid vs Unpaid CRM',
      value: `${metrics.paidCrmContacts} / ${metrics.unpaidCrmContacts}`,
      sub: `${metrics.totalCrmContacts} total form contacts`,
      icon: Users,
      action: 'crm' as AdminSection,
    },
    {
      label: 'Form Fees Verified',
      value: formatNGN(metrics.totalFeeCollectedNGN),
      sub: `${metrics.paidApplications} paid · ${metrics.copyBankCount} bank copies`,
      icon: Wallet,
      action: 'applications' as AdminSection,
    },
  ];

  const funnelStages = [
    { label: 'Page Views', count: metrics.totalPageViews },
    { label: 'Apply Started', count: metrics.applyStarts },
    { label: 'Applications Submitted', count: metrics.totalApplications },
    { label: 'Paid Verified', count: metrics.paidApplications },
    { label: 'Approved Students', count: metrics.approvedApplications },
  ];
  const funnelPeak = Math.max(1, ...funnelStages.map((s) => s.count));

  return (
    <div className="space-y-6">
      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          const cardContent = (
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#50575E]">{item.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-[#1D2327] font-mono tabular-nums truncate">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-[#646970] truncate tabular-nums">{item.sub}</p>
              </div>
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm bg-[#F0F6FC] text-[#2271B1]">
                <Icon className="size-4" aria-hidden="true" />
              </span>
            </div>
          );

          if (item.action) {
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.action!)}
                className="text-left bg-white border border-[#C3C4C7] hover:border-[#2271B1] hover:shadow-xs rounded-sm p-4 transition-all duration-150 cursor-pointer group"
              >
                {cardContent}
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#2271B1] group-hover:underline">
                  <span>Manage</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          }

          return (
            <div key={item.label} className="bg-white border border-[#C3C4C7] rounded-sm p-4">
              {cardContent}
            </div>
          );
        })}
      </div>

      {/* Main Analytics Grid (WordPress Metaboxes) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* 14-Day Website Traffic & Submissions Chart */}
        <section className="xl:col-span-8 bg-white border border-[#C3C4C7] rounded-sm">
          <div className="px-4 py-3 border-b border-[#DCDCDE] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#1D2327]">
                Website Traffic &amp; Form Conversions (Last 14 Days)
              </h2>
              <p className="text-xs text-[#646970]">
                Hover or tap any day bar to inspect daily page views and total form submissions.
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-[#50575E]">
              {hoveredDay
                ? `${hoveredDay.label}: ${hoveredDay.pageViews} views · ${hoveredDay.submissions} forms`
                : `14-Day Total: ${dailySeries.reduce((s, d) => s + d.pageViews, 0)} views · ${dailySeries.reduce((s, d) => s + d.submissions, 0)} forms`}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="h-52 flex items-end gap-1.5 sm:gap-2.5 border-b border-[#DCDCDE] pb-2">
              {dailySeries.map((day, idx) => {
                const heightPct = Math.max(6, Math.round((day.pageViews / maxDailyViews) * 100));
                const isActive = hoveredDayIndex === idx;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onMouseEnter={() => setHoveredDayIndex(idx)}
                    onMouseLeave={() => setHoveredDayIndex(null)}
                    onFocus={() => setHoveredDayIndex(idx)}
                    onClick={() => setHoveredDayIndex(idx)}
                    aria-label={`${day.label}: ${day.pageViews} views, ${day.submissions} form submissions`}
                    className="group flex-1 h-full flex flex-col justify-end items-center gap-1 cursor-pointer focus:outline-none"
                  >
                    <span className="text-[10px] font-mono tabular-nums text-[#646970] opacity-0 group-hover:opacity-100 transition-opacity">
                      {day.pageViews}
                    </span>
                    <div className="w-full flex items-end justify-center gap-0.5 flex-1">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[26px] rounded-t-xs transition-colors duration-150 ${
                          isActive ? 'bg-[#135E96]' : 'bg-[#2271B1] group-hover:bg-[#135E96]'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between gap-1 text-[10px] sm:text-xs font-mono text-[#646970] tabular-nums">
              <span>{dailySeries[0]?.label}</span>
              <span>{dailySeries[Math.floor(dailySeries.length / 2)]?.label}</span>
              <span>{dailySeries[dailySeries.length - 1]?.label}</span>
            </div>
          </div>
        </section>

        {/* WordPress At a Glance & Device Mix */}
        <section className="xl:col-span-4 bg-white border border-[#C3C4C7] rounded-sm flex flex-col">
          <div className="px-4 py-3 border-b border-[#DCDCDE]">
            <h2 className="text-sm font-semibold text-[#1D2327]">At a Glance</h2>
          </div>
          <div className="p-4 space-y-5 flex-1">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#F6F7F7] border border-[#DCDCDE] rounded-sm">
                <span className="text-[#646970] block">Applications</span>
                <span className="mt-0.5 block text-base font-bold text-[#1D2327] font-mono tabular-nums">
                  {formsByType.apply}
                </span>
              </div>
              <div className="p-3 bg-[#F6F7F7] border border-[#DCDCDE] rounded-sm">
                <span className="text-[#646970] block">Payment Proofs</span>
                <span className="mt-0.5 block text-base font-bold text-[#1D2327] font-mono tabular-nums">
                  {formsByType.payment}
                </span>
              </div>
              <div className="p-3 bg-[#F6F7F7] border border-[#DCDCDE] rounded-sm">
                <span className="text-[#646970] block">Contact Enquiries</span>
                <span className="mt-0.5 block text-base font-bold text-[#1D2327] font-mono tabular-nums">
                  {formsByType.contact}
                </span>
              </div>
              <div className="p-3 bg-[#F6F7F7] border border-[#DCDCDE] rounded-sm">
                <span className="text-[#646970] block">Certificates / News</span>
                <span className="mt-0.5 block text-base font-bold text-[#1D2327] font-mono tabular-nums">
                  {formsByType.certificate + formsByType.newsletter}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCDCDE]">
              <h3 className="text-xs font-semibold text-[#1D2327] mb-2.5">Visitor Devices</h3>
              <div className="space-y-2 text-xs">
                {[
                  { label: 'Mobile', count: deviceCounts.mobile, icon: Smartphone },
                  { label: 'Desktop', count: deviceCounts.desktop, icon: Monitor },
                  { label: 'Tablet', count: deviceCounts.tablet, icon: Tablet },
                ].map((dev) => {
                  const Icon = dev.icon;
                  const pct = Math.round((dev.count / totalDevices) * 100);
                  return (
                    <div key={dev.label} className="space-y-1">
                      <div className="flex items-center justify-between text-[#50575E]">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="size-3.5 text-[#646970]" aria-hidden="true" />
                          <span>{dev.label}</span>
                        </span>
                        <span className="font-mono tabular-nums">
                          {dev.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#F0F0F1] rounded-xs overflow-hidden">
                        <div className="h-full bg-[#2271B1]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCDCDE] flex items-center justify-between text-xs text-[#50575E]">
              <span>Privyr CRM Webhook</span>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="font-semibold text-[#2271B1] hover:underline cursor-pointer"
              >
                {overview.privyrConfigured ? 'Connected · Configure' : 'Not Configured · Setup'}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Funnel + Top Pages + Top Programmes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Admissions Conversion Funnel */}
        <section className="bg-white border border-[#C3C4C7] rounded-sm">
          <div className="px-4 py-3 border-b border-[#DCDCDE] flex items-center gap-2">
            <Activity className="size-4 text-[#2271B1]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#1D2327]">Admissions Funnel</h2>
          </div>
          <div className="p-4 space-y-3">
            {funnelStages.map((stage) => {
              const widthPct = stage.count === 0 ? 0 : Math.max(8, Math.round((stage.count / funnelPeak) * 100));
              return (
                <div key={stage.label} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[#1D2327]">
                    <span className="font-medium">{stage.label}</span>
                    <span className="font-mono tabular-nums font-semibold">{stage.count}</span>
                  </div>
                  <div className="h-2 w-full bg-[#F0F0F1] rounded-xs overflow-hidden">
                    <div className="h-full bg-[#2271B1]" style={{ width: `${widthPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Top Visited Pages */}
        <section className="bg-white border border-[#C3C4C7] rounded-sm">
          <div className="px-4 py-3 border-b border-[#DCDCDE] flex items-center gap-2">
            <FileText className="size-4 text-[#2271B1]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#1D2327]">Most Visited Pages</h2>
          </div>
          <div className="divide-y divide-[#DCDCDE]">
            {topPages.length === 0 ? (
              <p className="p-4 text-xs text-[#646970]">
                Page visits will populate automatically as visitors browse the website.
              </p>
            ) : (
              topPages.map((pg) => (
                <div
                  key={pg.path}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-[#F6F7F7] transition-colors"
                >
                  <span className="font-mono text-[#1D2327] truncate">{pg.path}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#2271B1] shrink-0">
                    {pg.views} views
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Top Programmes */}
        <section className="bg-white border border-[#C3C4C7] rounded-sm">
          <div className="px-4 py-3 border-b border-[#DCDCDE] flex items-center gap-2">
            <GraduationCap className="size-4 text-[#2271B1]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#1D2327]">Programme Demand</h2>
          </div>
          <div className="divide-y divide-[#DCDCDE]">
            {topPrograms.length === 0 ? (
              <p className="p-4 text-xs text-[#646970]">
                Programme views and application interest will appear here as visitors explore programmes.
              </p>
            ) : (
              topPrograms.map((prog) => (
                <div
                  key={prog.slug}
                  className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-[#F6F7F7] transition-colors"
                >
                  <span className="text-[#1D2327] font-medium truncate">{prog.slug}</span>
                  <span className="font-mono tabular-nums text-[#50575E] shrink-0">
                    {prog.views}v · {prog.applications} apps
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Recent Activity Metaboxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white border border-[#C3C4C7] rounded-sm">
          <div className="px-4 py-3 border-b border-[#DCDCDE] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#1D2327]">Recent Form Submissions</h2>
            <button
              type="button"
              onClick={() => onNavigate('inbox')}
              className="text-xs font-medium text-[#2271B1] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-[#DCDCDE]">
            {recentSubmissions.length === 0 ? (
              <p className="p-4 text-xs text-[#646970]">
                No form submissions recorded yet.
              </p>
            ) : (
              recentSubmissions.map((sub) => (
                <div key={sub.id} className="px-4 py-3 hover:bg-[#F6F7F7] transition-colors">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1D2327] truncate">{sub.fullName}</span>
                    <span className="font-mono tabular-nums text-[#646970] shrink-0">
                      {new Date(sub.createdAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#50575E] truncate">
                    <span className="uppercase font-semibold text-[#2271B1]">{sub.formType}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{sub.summary}</span>
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="bg-white border border-[#C3C4C7] rounded-sm">
          <div className="px-4 py-3 border-b border-[#DCDCDE] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#1D2327]">Instant Email Activity</h2>
            <button
              type="button"
              onClick={() => onNavigate('emails')}
              className="text-xs font-medium text-[#2271B1] hover:underline cursor-pointer"
            >
              View Email Logs
            </button>
          </div>
          <div className="divide-y divide-[#DCDCDE]">
            {recentEmails.length === 0 ? (
              <p className="p-4 text-xs text-[#646970]">
                Admin alerts and user welcome emails will be logged here on every form submission.
              </p>
            ) : (
              recentEmails.map((em) => (
                <div key={em.id} className="px-4 py-3 hover:bg-[#F6F7F7] transition-colors">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#1D2327] truncate">
                      {em.status === 'sent' ? (
                        <CheckCircle2 className="size-3.5 text-[#00A32A] shrink-0" aria-hidden="true" />
                      ) : (
                        <Mail className="size-3.5 text-[#2271B1] shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">{em.to}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#646970] shrink-0">
                      {em.direction === 'admin_alert'
                        ? 'Admin Alert'
                        : em.direction === 'user_welcome'
                          ? 'Welcome Email'
                          : 'Approval Email'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#50575E] truncate">{em.subject}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
