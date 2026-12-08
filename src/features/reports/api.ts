import { apiRequest } from '../../lib/api/httpClient';

export type ReportTargetType = 'user' | 'listing' | 'post' | 'group_message';

export interface ReportPayload {
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
}

export const reportsApi = {
  /**
   * Report a person or one of their things.
   *
   * The server resolves who owns the target — a client never gets to name the
   * account a report lands against.
   */
  create: (payload: ReportPayload) =>
    apiRequest<{ report: { id: string }; reportCount: number; banned: boolean }>('/reports', {
      method: 'POST',
      body: payload,
    }),
};

/** Builds the wa.me link. Returns null when the seller gave no number. */
export function whatsappLink(phone: string | null | undefined, message?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^0-9]/g, '');
  if (digits.length < 10) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}
