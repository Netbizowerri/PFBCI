import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { formatNGN } from '@/src/lib/format';
import type { ApplicationItem, ApprovalStatus, PaymentStatus } from './types';

interface WpApplicationsViewProps {
  applications: ApplicationItem[];
  loading: boolean;
  onUpdateApplication: (
    id: string,
    payload: {
      paymentStatus?: PaymentStatus;
      approvalStatus?: ApprovalStatus;
      adminNotes?: string;
      sendApprovalEmail?: boolean;
    },
  ) => Promise<void>;
}

type FilterKey =
  | 'all'
  | 'pending'
  | 'paid'
  | 'pending_verification'
  | 'unpaid'
  | 'approved'
  | 'rejected';

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function WpApplicationsView({
  applications,
  loading,
  onUpdateApplication,
}: WpApplicationsViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((item) => {
      if (filter === 'pending' && item.approvalStatus !== 'pending') return false;
      if (filter === 'approved' && item.approvalStatus !== 'approved') return false;
      if (filter === 'rejected' && item.approvalStatus !== 'rejected') return false;
      if (filter === 'paid' && item.paymentStatus !== 'paid') return false;
      if (filter === 'pending_verification' && item.paymentStatus !== 'pending_verification') return false;
      if (filter === 'unpaid' && item.paymentStatus !== 'unpaid') return false;

      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.referenceNumber.toLowerCase().includes(q) ||
        item.programTitle.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q)
      );
    });
  }, [applications, filter, search]);

  const handleAction = async (
    id: string,
    payload: {
      paymentStatus?: PaymentStatus;
      approvalStatus?: ApprovalStatus;
      adminNotes?: string;
      sendApprovalEmail?: boolean;
    },
  ) => {
    setBusyId(id);
    try {
      await onUpdateApplication(id, payload);
      if (selectedApp?.id === id) {
        setSelectedApp((prev) =>
          prev
            ? {
                ...prev,
                ...payload,
                updatedAt: new Date().toISOString(),
              }
            : null,
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Reference',
      'Full Name',
      'Email',
      'Phone',
      'Programme',
      'Level',
      'Mode',
      'Form Fee (NGN)',
      'Payment Status',
      'Approval Status',
      'Country',
      'Submitted At',
    ];
    const rows = filtered.map((a) => [
      a.referenceNumber,
      a.fullName,
      a.email,
      a.phone,
      a.programTitle,
      a.level,
      a.mode,
      a.formFeeNGN,
      a.paymentStatus,
      a.approvalStatus,
      a.countryOfResidence,
      a.createdAt,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pfbci-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const filterTabs: { key: FilterKey; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: applications.length },
    {
      key: 'pending_verification',
      label: 'Payment Submitted',
      count: applications.filter((a) => a.paymentStatus === 'pending_verification').length,
    },
    {
      key: 'paid',
      label: 'Paid',
      count: applications.filter((a) => a.paymentStatus === 'paid').length,
    },
    {
      key: 'unpaid',
      label: 'Unpaid',
      count: applications.filter((a) => a.paymentStatus === 'unpaid').length,
    },
    {
      key: 'approved',
      label: 'Approved',
      count: applications.filter((a) => a.approvalStatus === 'approved').length,
    },
  ];

  const renderPaymentLabel = (status: PaymentStatus) => {
    if (status === 'paid') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#007017]">
          <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Paid</span>
        </span>
      );
    }
    if (status === 'pending_verification') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#996800]">
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Transfer Sent</span>
        </span>
      );
    }
    return <span className="text-xs font-medium text-[#B32D2E]">Unpaid</span>;
  };

  const renderApprovalLabel = (status: ApprovalStatus) => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#007017]">
          <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Approved</span>
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B32D2E]">
          <XCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Declined</span>
        </span>
      );
    }
    return <span className="text-xs font-medium text-[#50575E]">Pending Review</span>;
  };

  return (
    <div className="space-y-4">
      {/* Toolbar: Filter Tabs + Search + Export */}
      <div className="bg-white border border-[#C3C4C7] rounded-sm p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter applications">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 min-h-[36px] rounded-sm text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.key
                  ? 'bg-[#2271B1] text-white'
                  : 'bg-[#F0F0F1] text-[#1D2327] hover:bg-[#DCDCDE]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="size-4 text-[#646970] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ref, email..."
              aria-label="Search applications"
              className="w-full rounded-sm border border-[#8C8F94] bg-white pl-9 pr-3 py-1.5 min-h-[38px] text-xs text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#2271B1] bg-white hover:bg-[#F0F6FC] text-[#2271B1] px-3 py-1.5 min-h-[38px] text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Applications List Table (Desktop) + Cards (Mobile) */}
      <div className="bg-white border border-[#C3C4C7] rounded-sm overflow-hidden">
        {loading && applications.length === 0 ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-11 bg-[#F0F0F1] rounded-sm animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-[#1D2327]">No matching applications found</p>
            <p className="mt-1 text-xs text-[#646970]">
              Student applications submitted on /apply will appear here immediately for fee verification and approval.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#C3C4C7] bg-[#F6F7F7] text-xs font-semibold text-[#1D2327]">
                    <th className="py-2.5 px-3">Applicant</th>
                    <th className="py-2.5 px-3">Reference</th>
                    <th className="py-2.5 px-3">Programme</th>
                    <th className="py-2.5 px-3 text-right">Fee</th>
                    <th className="py-2.5 px-3">Payment</th>
                    <th className="py-2.5 px-3">Approval</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCDCDE] text-xs">
                  {filtered.map((app) => {
                    const isBusy = busyId === app.id;
                    return (
                      <tr key={app.id} className="hover:bg-[#F6F7F7] transition-colors">
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-[#1D2327]">{app.fullName}</p>
                          <p className="text-[11px] text-[#646970]">
                            {app.email} · {app.phone}
                          </p>
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-[#2271B1]">
                          {app.referenceNumber}
                        </td>
                        <td className="py-2.5 px-3 max-w-[220px]">
                          <p className="text-[#1D2327] truncate">{app.programTitle}</p>
                          <p className="text-[11px] text-[#646970]">
                            {app.mode === 'online' ? 'Online' : 'On-Campus'} · {app.countryOfResidence}
                          </p>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-[#1D2327]">
                          {formatNGN(app.formFeeNGN)}
                        </td>
                        <td className="py-2.5 px-3">{renderPaymentLabel(app.paymentStatus)}</td>
                        <td className="py-2.5 px-3">{renderApprovalLabel(app.approvalStatus)}</td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {app.approvalStatus !== 'approved' ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleAction(app.id, {
                                    paymentStatus: 'paid',
                                    approvalStatus: 'approved',
                                    sendApprovalEmail: true,
                                  })
                                }
                                className="rounded-sm bg-[#2271B1] hover:bg-[#135E96] text-white px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                              >
                                {isBusy ? 'Saving...' : 'Verify Paid & Approve'}
                              </button>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedApp(app);
                                setNotesDraft(app.adminNotes || '');
                              }}
                              className="inline-flex items-center gap-1 rounded-sm border border-[#C3C4C7] bg-white hover:border-[#2271B1] hover:text-[#2271B1] px-2.5 py-1.5 text-[11px] font-medium text-[#1D2327] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Eye className="size-3.5" aria-hidden="true" />
                              <span>Inspect</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#DCDCDE]">
              {filtered.map((app) => {
                const isBusy = busyId === app.id;
                return (
                  <div key={app.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#1D2327]">{app.fullName}</p>
                        <p className="text-xs font-mono text-[#2271B1] tabular-nums">
                          {app.referenceNumber}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-[#1D2327] tabular-nums">
                        {formatNGN(app.formFeeNGN)}
                      </span>
                    </div>
                    <p className="text-xs text-[#50575E]">
                      {app.programTitle} · {app.mode === 'online' ? 'Online' : 'On-Campus'}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      {renderPaymentLabel(app.paymentStatus)}
                      {renderApprovalLabel(app.approvalStatus)}
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      {app.approvalStatus !== 'approved' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleAction(app.id, {
                              paymentStatus: 'paid',
                              approvalStatus: 'approved',
                              sendApprovalEmail: true,
                            })
                          }
                          className="flex-1 rounded-sm bg-[#2271B1] hover:bg-[#135E96] text-white px-3 py-2 min-h-[40px] text-xs font-medium cursor-pointer disabled:opacity-50"
                        >
                          {isBusy ? 'Saving...' : 'Verify Paid & Approve'}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedApp(app);
                          setNotesDraft(app.adminNotes || '');
                        }}
                        className="rounded-sm border border-[#C3C4C7] bg-white hover:border-[#2271B1] px-3 py-2 min-h-[40px] text-xs font-medium text-[#1D2327] cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Applicant Detail Modal */}
      {selectedApp ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Application ${selectedApp.referenceNumber}`}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedApp(null)}
        >
          <div
            className="w-full max-w-2xl bg-white border border-[#C3C4C7] rounded-sm shadow-xl overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1D2327] text-white px-5 py-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#72AEE6] tabular-nums">
                  {selectedApp.referenceNumber}
                </p>
                <h3 className="text-base font-semibold">{selectedApp.fullName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close application details"
                className="p-1.5 rounded-sm text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 max-h-[75dvh] overflow-y-auto space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#DCDCDE]">
                <div>
                  <span className="text-[#646970] block">Email &amp; Phone</span>
                  <span className="font-medium text-[#1D2327]">
                    {selectedApp.email} · {selectedApp.phone}
                  </span>
                </div>
                <div>
                  <span className="text-[#646970] block">Programme &amp; Mode</span>
                  <span className="font-medium text-[#1D2327]">
                    {selectedApp.programTitle} ({selectedApp.mode})
                  </span>
                </div>
                <div>
                  <span className="text-[#646970] block">Church &amp; Pastor</span>
                  <span className="font-medium text-[#1D2327]">
                    {selectedApp.churchName} ({selectedApp.pastorName})
                  </span>
                </div>
                <div>
                  <span className="text-[#646970] block">Qualification &amp; Ministry</span>
                  <span className="font-medium text-[#1D2327]">
                    {selectedApp.highestQualification} · {selectedApp.ministerialRole} ({selectedApp.yearsInMinistry} yrs)
                  </span>
                </div>
                <div>
                  <span className="text-[#646970] block">Nationality / Residence</span>
                  <span className="font-medium text-[#1D2327]">
                    {selectedApp.nationality} · {selectedApp.countryOfResidence}
                  </span>
                </div>
                <div>
                  <span className="text-[#646970] block">Payment Details</span>
                  <span className="font-medium text-[#1D2327]">
                    {selectedApp.amountPaid
                      ? `${selectedApp.amountPaid} (${selectedApp.bankUsed} on ${selectedApp.transferDate})`
                      : `Form Fee ${formatNGN(selectedApp.formFeeNGN)} — No transfer receipt matched yet`}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[#646970] block mb-1">Statement of Calling / Testimony</span>
                <p className="p-3 bg-[#F6F7F7] border border-[#DCDCDE] rounded-sm text-[#1D2327] leading-relaxed">
                  {selectedApp.testimony}
                </p>
              </div>

              <div>
                <label htmlFor="admin-app-notes" className="block font-medium text-[#1D2327] mb-1">
                  Internal Admissions Notes
                </label>
                <textarea
                  id="admin-app-notes"
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Record Providus Bank reconciliation reference or registrar notes..."
                  className="w-full rounded-sm border border-[#8C8F94] px-3 py-2 text-xs text-[#1D2327] focus:border-[#2271B1] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#DCDCDE]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === selectedApp.id}
                    onClick={() =>
                      handleAction(selectedApp.id, {
                        paymentStatus: 'paid',
                        approvalStatus: 'approved',
                        adminNotes: notesDraft,
                        sendApprovalEmail: true,
                      })
                    }
                    className="rounded-sm bg-[#007017] hover:bg-[#005A12] text-white px-3.5 py-2 min-h-[38px] text-xs font-medium cursor-pointer disabled:opacity-50"
                  >
                    Confirm Payment &amp; Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === selectedApp.id}
                    onClick={() =>
                      handleAction(selectedApp.id, {
                        paymentStatus: selectedApp.paymentStatus === 'paid' ? 'unpaid' : 'paid',
                        adminNotes: notesDraft,
                      })
                    }
                    className="rounded-sm border border-[#2271B1] text-[#2271B1] hover:bg-[#F0F6FC] px-3 py-2 min-h-[38px] text-xs font-medium cursor-pointer disabled:opacity-50"
                  >
                    {selectedApp.paymentStatus === 'paid' ? 'Mark Unpaid' : 'Mark Paid'}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === selectedApp.id}
                    onClick={() =>
                      handleAction(selectedApp.id, {
                        approvalStatus: 'rejected',
                        adminNotes: notesDraft,
                      })
                    }
                    className="rounded-sm border border-[#D63638] text-[#B32D2E] hover:bg-[#FCF0F1] px-3 py-2 min-h-[38px] text-xs font-medium cursor-pointer disabled:opacity-50"
                  >
                    Decline
                  </button>
                </div>

                <button
                  type="button"
                  disabled={busyId === selectedApp.id}
                  onClick={() =>
                    handleAction(selectedApp.id, {
                      adminNotes: notesDraft,
                    })
                  }
                  className="rounded-sm bg-[#2271B1] hover:bg-[#135E96] text-white px-3.5 py-2 min-h-[38px] text-xs font-medium cursor-pointer disabled:opacity-50"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
