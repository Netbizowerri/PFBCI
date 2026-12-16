import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Check } from 'lucide-react';
import {
  ACTIVE_LEVELS,
  formatDuration,
  getProgramBySlug,
  getProgramsByLevel,
  LEVEL_META,
  type Level,
} from '@/src/content/programs';
import {
  applyStep1Schema,
  applyStep2Schema,
  applyStep3Schema,
  fullApplicationSchema,
  type ApplicationFormValues,
} from '@/src/forms/schemas';
import { useFormspreeAction, SubmitStatusButton } from '@/src/forms/useFormspree';
import { formatNGN, generateReferenceNumber } from '@/src/lib/format';
import { trackEvent } from '@/src/lib/analytics';
import { PageMeta } from '@/src/lib/seo';
import { PageHero, PageSection } from '@/src/app/PageLayout';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import {
  CheckboxField,
  HoneypotField,
  SelectField,
  TextareaField,
  TextField,
} from '@/src/components/ui/Field';

const DRAFT_KEY = 'pfbci_apply_draft_v1';

const STEP_LABELS = [
  'Personal Details',
  'Programme Choice',
  'Ministry Background',
  'Review & Submit',
] as const;

const START_OPTIONS = [
  'Next Available Cohort (Rolling Admission)',
  'January / First Quarter Intake (Pending Confirmation)',
  'May / Mid-Year Intake (Pending Confirmation)',
  'September / Third Quarter Intake (Pending Confirmation)',
];

function createDefaultValues(preselectedSlug?: string | null): ApplicationFormValues {
  const preselected = preselectedSlug ? getProgramBySlug(preselectedSlug) : undefined;
  const defaultLevel: Level = preselected ? preselected.level : ACTIVE_LEVELS[0].id;
  const levelPrograms = getProgramsByLevel(defaultLevel);

  return {
    fullName: '',
    gender: 'Male',
    dateOfBirth: '',
    nationality: 'Nigerian',
    countryOfResidence: 'Nigeria',
    phone: '',
    whatsappPreferred: true,
    email: '',
    level: defaultLevel,
    programSlug: preselected ? preselected.slug : levelPrograms[0]?.slug || '',
    mode: 'online',
    preferredStart: START_OPTIONS[0],
    highestQualification: '',
    churchName: '',
    pastorName: '',
    ministerialRole: '',
    yearsInMinistry: '',
    testimony: '',
    consent: true,
    _gotcha: '',
  };
}

export function Component() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedSlug = searchParams.get('program');
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const hasTrackedStart = useRef(false);

  const [step, setStep] = useState<number>(0);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [values, setValues] = useState<ApplicationFormValues>(() => {
    const base = createDefaultValues(preselectedSlug);
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ApplicationFormValues>;
        const merged = { ...base, ...parsed, consent: false as unknown as true };
        if (preselectedSlug) {
          const found = getProgramBySlug(preselectedSlug);
          if (found) {
            merged.level = found.level;
            merged.programSlug = found.slug;
          }
        }
        return merged;
      }
    } catch {
      // Ignore draft parse error
    }
    return { ...base, consent: false as unknown as true };
  });

  const referenceRef = useRef<string>(generateReferenceNumber());

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    } catch {
      // Ignore storage error
    }
  }, [values]);

  useEffect(() => {
    if (!hasTrackedStart.current) {
      hasTrackedStart.current = true;
      trackEvent('apply_start');
    }
  }, []);

  const focusStepHeading = () => {
    window.setTimeout(() => {
      stepHeadingRef.current?.focus();
    }, 30);
  };

  const { state, formAction } = useFormspreeAction<ApplicationFormValues>({
    endpoint: 'apply',
    schema: fullApplicationSchema,
    buildSubject: (formValues) => {
      const prog = getProgramBySlug(formValues.programSlug);
      return `New Application: ${prog?.title || formValues.programSlug} | ${formValues.fullName} (${referenceRef.current})`;
    },
    getReplyTo: (formValues) => formValues.email,
    getMeta: (formValues) => {
      const prog = getProgramBySlug(formValues.programSlug);
      return {
        referenceNumber: referenceRef.current,
        programTitle: prog?.title || formValues.programSlug,
        formFeeNGN: LEVEL_META[formValues.level].formFeeNGN,
      };
    },
    onSuccess: (formValues) => {
      const prog = getProgramBySlug(formValues.programSlug);
      trackEvent('apply_submit', { program: formValues.programSlug, mode: formValues.mode });
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore
      }
      navigate('/apply/success', {
        replace: true,
        state: {
          referenceNumber: referenceRef.current,
          fullName: formValues.fullName,
          email: formValues.email,
          programTitle: prog?.title || formValues.programSlug,
          mode: formValues.mode,
          formFeeNGN: LEVEL_META[formValues.level].formFeeNGN,
        },
      });
    },
  });

  const updateField = <K extends keyof ApplicationFormValues>(
    field: K,
    value: ApplicationFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (stepErrors[field]) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleLevelChange = (nextLevel: Level) => {
    const levelPrograms = getProgramsByLevel(nextLevel);
    setValues((prev) => ({
      ...prev,
      level: nextLevel,
      programSlug: levelPrograms[0]?.slug || '',
    }));
  };

  const validateCurrentStep = (targetStep: number): boolean => {
    const schema =
      targetStep === 0
        ? applyStep1Schema
        : targetStep === 1
          ? applyStep2Schema
          : targetStep === 2
            ? applyStep3Schema
            : null;
    if (!schema) return true;

    const result = schema.safeParse(values);
    if (result.success) {
      setStepErrors({});
      return true;
    }

    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] || '');
      if (key && !errors[key]) {
        errors[key] = issue.message;
      }
    }
    setStepErrors(errors);
    return false;
  };

  const handleNext = () => {
    if (!validateCurrentStep(step)) return;
    setStep((prev) => Math.min(prev + 1, STEP_LABELS.length - 1));
    focusStepHeading();
  };

  const handlePrevious = () => {
    setStepErrors({});
    setStep((prev) => Math.max(prev - 1, 0));
    focusStepHeading();
  };

  const mergedErrors: Record<string, string> = {
    ...stepErrors,
    ...(state.fieldErrors as Record<string, string>),
  };

  const programsForLevel = getProgramsByLevel(values.level);
  const selectedProgram = getProgramBySlug(values.programSlug);

  return (
    <>
      <PageMeta
        title="Online Application | Apply to PFBCI Bible College Lagos"
        description="Apply online to Pillars of Fire Bible College International (PFBCI), Lagos. Complete the 4-step ministerial admissions form for online or on-campus study."
        path="/apply"
        keywords={[
          'online Bible college application',
          'apply to Bible college Lagos',
          'Christian college application form',
          'ministry training application',
          'PFBCI online application',
        ]}
      />

      <PageHero
        eyebrow="Admissions Portal"
        title="Apply to Pillars of Fire Bible College International"
        description="Complete the four steps below. Your draft is saved automatically in your browser session while you complete the form."
        breadcrumbs={[
          { label: 'Admissions', to: '/admissions' },
          { label: 'Apply' },
        ]}
      />

      <PageSection variant="canvas">
        <div className="mx-auto max-w-3xl">
          {/* Progress Stepper */}
          <nav aria-label="Application progress" className="mb-8">
            <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STEP_LABELS.map((label, idx) => {
                const isDone = idx < step;
                const isCurrent = idx === step;
                return (
                  <li
                    key={label}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      isCurrent
                        ? 'bg-white border-[var(--color-primary)] shadow-sm'
                        : isDone
                          ? 'bg-[var(--color-bg-subtle)] border-[var(--color-border-strong)]'
                          : 'bg-white/60 border-[var(--color-border)]'
                    }`}
                  >
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-primary)] tabular-nums">
                      {isDone ? (
                        <Check className="size-3.5 text-[var(--color-success)]" aria-hidden="true" />
                      ) : null}
                      <span>Step {idx + 1}</span>
                    </p>
                    <p
                      className={`mt-1 text-xs sm:text-sm font-semibold ${
                        isCurrent ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-muted)]'
                      }`}
                    >
                      {label}
                    </p>
                  </li>
                );
              })}
            </ol>
          </nav>

          <Card padding="lg">
            <form
              action={() => formAction({ ...values, referenceNumber: referenceRef.current } as ApplicationFormValues)}
              noValidate
            >
              <HoneypotField
                value={values._gotcha || ''}
                onChange={(val) => updateField('_gotcha', val)}
              />

              {state.status === 'error' && state.message ? (
                <div
                  role="alert"
                  className="mb-6 rounded-xl border border-[var(--color-accent)] bg-[var(--color-accent-tint)] p-4 flex items-start gap-3 text-sm text-[var(--color-ink)]"
                >
                  <AlertCircle className="size-5 shrink-0 text-[var(--color-accent)] mt-0.5" aria-hidden="true" />
                  <p>{state.message}</p>
                </div>
              ) : null}

              {/* Step 1: Personal */}
              {step === 0 ? (
                <div className="space-y-5">
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-xl font-bold text-[var(--color-ink)] outline-none"
                  >
                    Step 1: Personal &amp; Contact Information
                  </h2>
                  <TextField
                    label="Full name"
                    name="fullName"
                    autoComplete="name"
                    required
                    value={values.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    error={mergedErrors.fullName}
                    placeholder="e.g. Adaeze Blessing Okafor"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <SelectField
                      label="Gender"
                      name="gender"
                      required
                      value={values.gender}
                      onChange={(e) => updateField('gender', e.target.value as 'Male' | 'Female')}
                      error={mergedErrors.gender}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </SelectField>

                    <TextField
                      label="Date of birth"
                      name="dateOfBirth"
                      type="date"
                      autoComplete="bday"
                      required
                      value={values.dateOfBirth}
                      onChange={(e) => updateField('dateOfBirth', e.target.value)}
                      error={mergedErrors.dateOfBirth}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <TextField
                      label="Nationality"
                      name="nationality"
                      required
                      value={values.nationality}
                      onChange={(e) => updateField('nationality', e.target.value)}
                      error={mergedErrors.nationality}
                    />
                    <TextField
                      label="Country of residence"
                      name="countryOfResidence"
                      autoComplete="country-name"
                      required
                      value={values.countryOfResidence}
                      onChange={(e) => updateField('countryOfResidence', e.target.value)}
                      error={mergedErrors.countryOfResidence}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <TextField
                      label="Phone number"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      hint="Include country code (e.g. +234 803... or +44 7...)"
                      required
                      value={values.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      error={mergedErrors.phone}
                    />
                    <TextField
                      label="Email address"
                      name="email"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      value={values.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      error={mergedErrors.email}
                    />
                  </div>

                  <CheckboxField
                    name="whatsappPreferred"
                    label="Use this phone number for WhatsApp admissions updates"
                    checked={values.whatsappPreferred}
                    onChange={(checked) => updateField('whatsappPreferred', checked)}
                  />
                </div>
              ) : null}

              {/* Step 2: Programme */}
              {step === 1 ? (
                <div className="space-y-5">
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-xl font-bold text-[var(--color-ink)] outline-none"
                  >
                    Step 2: Programme &amp; Study Mode
                  </h2>

                  <SelectField
                    label="Programme level"
                    name="level"
                    required
                    value={values.level}
                    onChange={(e) => handleLevelChange(e.target.value as Level)}
                    error={mergedErrors.level}
                  >
                    {ACTIVE_LEVELS.map((lvl) => (
                      <option key={lvl.id} value={lvl.id}>
                        {lvl.label} ({lvl.durationLabel})
                      </option>
                    ))}
                  </SelectField>

                  <SelectField
                    label="Specific programme"
                    name="programSlug"
                    required
                    value={values.programSlug}
                    onChange={(e) => updateField('programSlug', e.target.value)}
                    error={mergedErrors.programSlug}
                  >
                    {programsForLevel.map((prog) => (
                      <option key={prog.slug} value={prog.slug}>
                        {prog.title}
                      </option>
                    ))}
                  </SelectField>

                  <div className="rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-4 py-3 text-sm flex items-center justify-between gap-4">
                    <span className="font-medium text-[var(--color-ink)]">
                      {LEVEL_META[values.level].label} Application Form Fee
                    </span>
                    <span className="font-bold text-[var(--color-primary)] tabular-nums">
                      {formatNGN(LEVEL_META[values.level].formFeeNGN)}
                    </span>
                  </div>

                  <fieldset className="space-y-2.5">
                    <legend className="text-sm font-medium text-[var(--color-ink)]">
                      Preferred study mode <span className="text-[var(--color-accent)]">*</span>
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        {
                          value: 'online' as const,
                          title: 'Online Study',
                          desc: 'Live virtual sessions & guided remote coursework worldwide.',
                        },
                        {
                          value: 'on-campus' as const,
                          title: 'On-Campus (Lagos)',
                          desc: 'In-person classes at Egan Igando, Lagos, Nigeria.',
                        },
                      ].map((option) => (
                        <label
                          key={option.value}
                          className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                            values.mode === option.value
                              ? 'border-[var(--color-primary)] bg-[var(--color-bg-subtle)]'
                              : 'border-slate-300 bg-white hover:border-[var(--color-primary)]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="mode"
                            value={option.value}
                            checked={values.mode === option.value}
                            onChange={() => updateField('mode', option.value)}
                            className="mt-1 size-4 accent-[var(--color-primary)]"
                          />
                          <span>
                            <span className="block text-sm font-semibold text-[var(--color-ink)]">
                              {option.title}
                            </span>
                            <span className="block text-xs text-[var(--color-ink-muted)] mt-0.5">
                              {option.desc}
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <SelectField
                    label="Preferred start cohort"
                    name="preferredStart"
                    required
                    value={values.preferredStart}
                    onChange={(e) => updateField('preferredStart', e.target.value)}
                    error={mergedErrors.preferredStart}
                  >
                    {START_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </SelectField>
                </div>
              ) : null}

              {/* Step 3: Background */}
              {step === 2 ? (
                <div className="space-y-5">
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-xl font-bold text-[var(--color-ink)] outline-none"
                  >
                    Step 3: Academic &amp; Ministry Background
                  </h2>

                  <TextField
                    label="Highest academic or theological qualification"
                    name="highestQualification"
                    required
                    hint="e.g. WAEC, HND, B.Sc, Diploma in Theology, Master's Degree"
                    value={values.highestQualification}
                    onChange={(e) => updateField('highestQualification', e.target.value)}
                    error={mergedErrors.highestQualification}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <TextField
                      label="Local church or ministry name"
                      name="churchName"
                      required
                      value={values.churchName}
                      onChange={(e) => updateField('churchName', e.target.value)}
                      error={mergedErrors.churchName}
                    />
                    <TextField
                      label="Pastor or spiritual overseer's name"
                      name="pastorName"
                      required
                      value={values.pastorName}
                      onChange={(e) => updateField('pastorName', e.target.value)}
                      error={mergedErrors.pastorName}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <TextField
                      label="Current ministerial role"
                      name="ministerialRole"
                      required
                      placeholder="e.g. Assistant Pastor, Choir Leader, Church Worker"
                      value={values.ministerialRole}
                      onChange={(e) => updateField('ministerialRole', e.target.value)}
                      error={mergedErrors.ministerialRole}
                    />
                    <TextField
                      label="Years in Christian ministry"
                      name="yearsInMinistry"
                      inputMode="numeric"
                      required
                      placeholder="e.g. 4"
                      value={values.yearsInMinistry}
                      onChange={(e) => updateField('yearsInMinistry', e.target.value)}
                      error={mergedErrors.yearsInMinistry}
                    />
                  </div>

                  <div>
                    <TextareaField
                      label="Short testimony and statement of calling"
                      name="testimony"
                      required
                      maxLength={1000}
                      rows={5}
                      hint="Share briefly how you came to faith and why you wish to study at PFBCI (maximum 1,000 characters)."
                      value={values.testimony}
                      onChange={(e) => updateField('testimony', e.target.value)}
                      error={mergedErrors.testimony}
                    />
                    <p className="mt-1 text-right text-xs text-[var(--color-ink-subtle)] tabular-nums">
                      {values.testimony.length} / 1,000 characters
                    </p>
                  </div>
                </div>
              ) : null}

              {/* Step 4: Review & Submit */}
              {step === 3 ? (
                <div className="space-y-6">
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-xl font-bold text-[var(--color-ink)] outline-none"
                  >
                    Step 4: Review and Submit Application
                  </h2>

                  <div className="rounded-xl bg-[var(--color-bg-canvas)] border border-[var(--color-border)] p-5 space-y-5 text-sm">
                    <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                      <h3 className="font-bold text-[var(--color-ink)]">Personal Details</h3>
                      <button
                        type="button"
                        onClick={() => setStep(0)}
                        className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Full Name</dt>
                        <dd className="font-medium text-[var(--color-ink)]">{values.fullName}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Email &amp; Phone</dt>
                        <dd className="font-medium text-[var(--color-ink)]">
                          {values.email} · {values.phone}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Nationality / Residence</dt>
                        <dd className="font-medium text-[var(--color-ink)]">
                          {values.nationality} / {values.countryOfResidence}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Date of Birth &amp; Gender</dt>
                        <dd className="font-medium text-[var(--color-ink)]">
                          {values.dateOfBirth} · {values.gender}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3 pt-2">
                      <h3 className="font-bold text-[var(--color-ink)]">Programme Choice</h3>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Programme</dt>
                        <dd className="font-medium text-[var(--color-ink)]">
                          {selectedProgram?.title} ({LEVEL_META[values.level].label} ·{' '}
                          {selectedProgram ? formatDuration(selectedProgram.durationMonths) : ''})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Mode &amp; Start</dt>
                        <dd className="font-medium text-[var(--color-ink)]">
                          {values.mode === 'online' ? 'Online Study' : 'On-Campus (Lagos)'} · {values.preferredStart}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Application Form Fee</dt>
                        <dd className="font-bold text-[var(--color-primary)] tabular-nums">
                          {formatNGN(LEVEL_META[values.level].formFeeNGN)}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3 pt-2">
                      <h3 className="font-bold text-[var(--color-ink)]">Ministry Background</h3>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Qualification</dt>
                        <dd className="font-medium text-[var(--color-ink)]">{values.highestQualification}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Church &amp; Pastor</dt>
                        <dd className="font-medium text-[var(--color-ink)]">
                          {values.churchName} ({values.pastorName})
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-[var(--color-ink-subtle)]">Role &amp; Testimony</dt>
                        <dd className="font-medium text-[var(--color-ink)]">
                          {values.ministerialRole} ({values.yearsInMinistry} years) — {values.testimony}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
                    After submitting, you will receive your application reference number and instructions on emailing your passport photograph and prior academic certificates to our Admissions Office.
                  </p>

                  <CheckboxField
                    name="consent"
                    required
                    label="I confirm that the details entered above are accurate and consent to Pillars of Fire Bible College International processing my application."
                    checked={Boolean(values.consent)}
                    onChange={(checked) => updateField('consent', checked as true)}
                    error={mergedErrors.consent}
                  />
                </div>
              ) : null}

              {/* Wizard Footer Controls */}
              <div className="mt-8 pt-6 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
                {step > 0 ? (
                  <Button variant="secondary" onClick={handlePrevious} enterKeyHint="previous">
                    Previous Step
                  </Button>
                ) : (
                  <span />
                )}

                {step < STEP_LABELS.length - 1 ? (
                  <Button variant="primary" onClick={handleNext} enterKeyHint="next">
                    Continue to Step {step + 2}
                  </Button>
                ) : (
                  <SubmitStatusButton idleLabel="Submit Application" pendingLabel="Submitting Application..." />
                )}
              </div>
            </form>
          </Card>
        </div>
      </PageSection>
    </>
  );
}

export default Component;
