import { gymConfig } from '../config/gymConfig';

export interface TrialFormValues {
  name: string;
  phone: string;
  preferredTime: string;
  planInterest?: string;
}

export interface TrialFormErrors {
  name?: string;
  phone?: string;
  preferredTime?: string;
}

/**
 * Strips spaces, dashes, parentheses, and a leading +91/91/0 prefix to obtain
 * a clean 10-digit Indian mobile number for validation.
 */
export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

/**
 * Validates the Free Trial form inputs and returns field-specific error messages.
 */
export function validateTrialForm(values: TrialFormValues): TrialFormErrors {
  const errors: TrialFormErrors = {};

  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name = 'Please enter your name.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (trimmedName.length > 60) {
    errors.name = 'Please enter a shorter name (under 60 characters).';
  }

  const normalizedPhone = normalizeIndianPhone(values.phone);
  if (!normalizedPhone) {
    errors.phone = 'Please enter your 10-digit mobile number.';
  } else if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
  }

  if (!values.preferredTime.trim()) {
    errors.preferredTime = 'Please select your preferred gym time.';
  }

  return errors;
}

/**
 * Builds a clean, pre-filled WhatsApp message URL targeting the gym's number.
 */
export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${gymConfig.contact.whatsappNumber}?text=${encoded}`;
}

/**
 * Formats a Free Trial enquiry into a readable WhatsApp text payload.
 */
export function formatTrialWhatsAppMessage(values: TrialFormValues): string {
  const cleanPhone = normalizeIndianPhone(values.phone);
  const lines = [
    `Hi ${gymConfig.identity.name}, I would like to book a Free Trial.`,
    `Name: ${values.name.trim()}`,
    `Phone: +91 ${cleanPhone}`,
    `Preferred Time: ${values.preferredTime}`,
  ];

  if (values.planInterest) {
    lines.push(`Interested Plan: ${values.planInterest}`);
  }

  return lines.join('\n');
}

/**
 * Optionally forwards the enquiry to a free webhook endpoint (e.g., Formspree or
 * Web3Forms) if configured in `gymConfig.enquiry.webhookEndpoint`.
 */
export async function submitToOptionalWebhook(
  values: TrialFormValues
): Promise<{ sent: boolean; error?: string }> {
  const endpoint = gymConfig.enquiry.webhookEndpoint.trim();
  if (!endpoint) {
    return { sent: false };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        gym: gymConfig.identity.name,
        name: values.name.trim(),
        phone: `+91 ${normalizeIndianPhone(values.phone)}`,
        preferredTime: values.preferredTime,
        planInterest: values.planInterest || 'Not specified',
      }),
    });

    if (!response.ok) {
      return {
        sent: false,
        error: 'Email forwarding could not be reached right now — use WhatsApp below.',
      };
    }

    return { sent: true };
  } catch {
    return {
      sent: false,
      error: 'Email forwarding could not be reached right now — use WhatsApp below.',
    };
  }
}

/**
 * Formats INR currency amounts cleanly with Indian locale grouping (e.g., ₹1,400).
 */
export function formatInr(amount: number): string {
  return `${gymConfig.pricing.currencySymbol}${amount.toLocaleString('en-IN')}`;
}
