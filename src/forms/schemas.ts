import { z } from 'zod';

export const applyStep1Schema = z.object({
  fullName: z.string().trim().min(3, 'Please enter your full name (at least 3 characters).'),
  gender: z.enum(['Male', 'Female'], { message: 'Please select your gender.' }),
  dateOfBirth: z
    .string()
    .trim()
    .min(1, 'Please provide your date of birth.')
    .refine((val) => {
      const parsed = Date.parse(val);
      return !Number.isNaN(parsed) && parsed < Date.now();
    }, 'Please enter a valid date of birth in the past.'),
  nationality: z.string().trim().min(2, 'Please enter your nationality.'),
  countryOfResidence: z.string().trim().min(2, 'Please enter your country of residence.'),
  phone: z.string().trim().min(7, 'Please enter a valid telephone number including country code.'),
  whatsappPreferred: z.boolean(),
  email: z.string().trim().email('Please enter a valid email address.'),
});

export const applyStep2Schema = z.object({
  level: z.enum(['certificate', 'diploma', 'bachelor', 'masters', 'doctorate', 'phd'], {
    message: 'Please choose a programme level.',
  }),
  programSlug: z.string().trim().min(1, 'Please select a specific programme.'),
  mode: z.enum(['online', 'on-campus'], { message: 'Please choose Online or On-Campus study.' }),
  preferredStart: z.string().trim().min(1, 'Please select a preferred start option.'),
});

export const applyStep3Schema = z.object({
  highestQualification: z.string().trim().min(2, 'Please enter your highest academic or ministerial qualification.'),
  churchName: z.string().trim().min(2, 'Please enter your local church or ministry name.'),
  pastorName: z.string().trim().min(2, "Please enter your pastor's or overseer's name."),
  ministerialRole: z.string().trim().min(2, 'Please state your current role in ministry or church service.'),
  yearsInMinistry: z
    .string()
    .trim()
    .min(1, 'Please indicate how many years you have served in ministry.')
    .refine((val) => /^\d+$/.test(val) && Number(val) >= 0 && Number(val) <= 80, 'Please enter a whole number between 0 and 80.'),
  testimony: z
    .string()
    .trim()
    .min(20, 'Please share a brief statement of your calling and testimony (at least 20 characters).')
    .max(1000, 'Your testimony must be 1,000 characters or fewer.'),
});

export const applyStep4Schema = z.object({
  consent: z.literal(true, {
    message: 'Please confirm that the information provided is accurate and consent to admissions processing.',
  }),
  _gotcha: z.string().max(0).optional(),
});

export const fullApplicationSchema = applyStep1Schema
  .merge(applyStep2Schema)
  .merge(applyStep3Schema)
  .merge(applyStep4Schema);

export type ApplicationFormValues = z.infer<typeof fullApplicationSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().min(7, 'Please enter a valid phone or WhatsApp number.'),
  subject: z.string().trim().min(1, 'Please choose an enquiry subject.'),
  message: z.string().trim().min(10, 'Please enter your message (at least 10 characters).').max(2000),
  _gotcha: z.string().max(0).optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export const paymentConfirmationSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter the payer or applicant full name.'),
  email: z.string().trim().email('Please enter a valid email address for receipt confirmation.'),
  referenceNumber: z
    .string()
    .trim()
    .min(4, 'Please enter your application reference number (or write NEW if applying shortly).'),
  programSlug: z.string().trim().min(1, 'Please select the programme paid for.'),
  amountPaid: z.string().trim().min(2, 'Please enter the amount transferred (including currency, e.g. NGN or USD).'),
  transferDate: z.string().trim().min(1, 'Please select the transfer date.'),
  bankUsed: z.string().trim().min(2, 'Please enter the bank or transfer channel used.'),
  note: z.string().trim().max(600).optional(),
  _gotcha: z.string().max(0).optional(),
});

export type PaymentConfirmationValues = z.infer<typeof paymentConfirmationSchema>;

export const certificateRequestSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name as it should appear on the certificate.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().min(7, 'Please enter your telephone or WhatsApp number.'),
  graduationDetails: z.string().trim().min(3, 'Please enter your matriculation number and/or graduation year.'),
  programCompleted: z.string().trim().min(2, 'Please select or enter the programme completed at PFBCI.'),
  affiliatedUniversity: z.string().trim().min(1, 'Please choose the international affiliated university.'),
  deliveryAddress: z.string().trim().min(10, 'Please enter your complete postal delivery address including country.'),
  _gotcha: z.string().max(0).optional(),
});

export type CertificateRequestValues = z.infer<typeof certificateRequestSchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  _gotcha: z.string().max(0).optional(),
});
