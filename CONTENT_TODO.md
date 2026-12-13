# Content Sign-Off Checklist (`CONTENT_TODO.md`)

All items below use clearly structured placeholder copy until confirmed by Pillars of Fire Bible College International (PFBCI):

1. **Q1 — Certificate-Level Programmes (3 Months)**
   - File: `src/content/programs.ts`
   - Status: The `certificate` level (`3 Months`) is implemented in `Level` and `LEVEL_META`, and automatically hidden from the UI until programme entries are added.

2. **Q2 — Tuition Fees & Instalment Plans**
   - Files: `src/content/programs.ts` (`tuitionNGN`), `src/routes/fees-and-payment/FeesAndPaymentPage.tsx`
   - Status: Currently displays *"Contact admissions for current fees"*. Supply Naira amounts (`tuitionNGN`) per level or programme to display exact figures.

3. **Q3 — Official Email, Phone, WhatsApp & Social Links**
   - File: `src/content/site.ts` (`SITE_CONFIG.contact`)
   - Placeholders currently set:
     - `admissionsEmail`: `admissions@pillarsoffirebiblecollege.org`
     - `infoEmail`: `info@pillarsoffirebiblecollege.org`
     - `phoneDisplay`: `+234 800 000 0000`
     - `whatsappNumber`: `2348000000000`
     - `socials`: Marked as pending official URLs.

4. **Q5 — Intake Dates & Specific Entry Requirements**
   - Files: `src/content/site.ts` (`SITE_CONFIG.admissions`), `src/content/programs.ts` (`LEVEL_META.*.generalEntry`), `src/routes/apply/ApplyPage.tsx` (`START_OPTIONS`)
   - Status: Rolling / quarterly intake placeholders and standard faith-based ministerial entry criteria require client review.

5. **Programme Summaries, Outcomes & Sample Course Areas**
   - File: `src/content/programs.ts`
   - Status: Tailored placeholder summaries, 4 learning outcomes, and 4 illustrative course modules were authored for each of the 34 programmes. Review against official PFBCI syllabi.

6. **Core Values & President's Expanded Speech Paragraphs**
   - Files: `src/content/site.ts` (`coreValues`), `src/content/leadership.ts` (`PRESIDENT_SPEECH`)
   - Status: Derived faithfully from the supplied Mission statement and President's welcome excerpt (with grammar refined in British English). Confirm final wording with Prof. Samuel Oluwatoyin Ibitoye.

7. **Q6 & Q7 — Accreditation Verification & Bank Account Confirmation**
   - Files: `src/content/affiliations.ts`, `src/content/site.ts` (`bankDetails`)
   - Action required pre-launch: Obtain copies of ICAN accreditation and affiliated university agreements, and verify Providus Bank Plc (`9639902316`) account name match.

8. **Online Learning Format Details**
   - File: `src/content/site.ts` (`onlineLearning`)
   - Status: General description of virtual sessions and mentorship; confirm exact conferencing platform and weekly lecture days.
