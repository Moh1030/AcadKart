import { useState } from 'react';
import { checkAlreadyReported, createReport } from '@/features/reports/services/reports.service';
import { REPORT_REASONS } from '@/features/reports/constants/reportReasons';


export { REPORT_REASONS };

/**
 * Hook to manage report submissions and duplicate checks.
 */
export function useReports() {
  const [submitting, setSubmitting] = useState(false);

  async function hasAlreadyReported(listingId, reporterId) {
    try {
      return await checkAlreadyReported(listingId, reporterId);
    } catch (e) {
      console.error('[useReports] Failed to check existing reports:', e);
      return false;
    }
  }

  async function submitReport(payload) {
    setSubmitting(true);
    try {
      await createReport(payload);
    } finally {
      setSubmitting(false);
    }
  }

  return { submitReport, hasAlreadyReported, submitting };
}
