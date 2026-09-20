import { useState } from 'react';
import { useReports } from '@/features/reports/hooks/useReports';
import { useToast } from '@/hooks/useToast';

/**
 * Custom hook to handle reporting logic for a listing.
 */
export default function useReportListing({ listing, user, navigate }) {
  const { submitReport, hasAlreadyReported, submitting: submittingReport } = useReports();
  const { showToast } = useToast();
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [alreadyReported, setAlreadyReported] = useState(false);
  const [checkingReportStatus, setCheckingReportStatus] = useState(false);

  const handleOpenReportModal = async () => {
    if (!user) {
      navigate(`/login?redirectTo=/listing/${listing?.id || ''}`);
      return;
    }
    if (!listing) return;

    const isOwner = user.id === listing.sellerId;
    if (isOwner) {
      showToast("You can't report your own listing", 'info');
      return;
    }

    setCheckingReportStatus(true);
    try {
      const already = await hasAlreadyReported(listing.id, user.id);
      if (already) {
        setAlreadyReported(true);
        showToast("You've already reported this listing. Our team will review it.", 'info');
        return;
      }
      setReportReason('');
      setReportDetails('');
      setShowReportModal(true);
    } catch {
      setShowReportModal(true);
    } finally {
      setCheckingReportStatus(false);
    }
  };

  const handleSubmitReport = async () => {
    if (!user) {
      navigate(`/login?redirectTo=/listing/${listing?.id || ''}`);
      return;
    }
    if (!listing) return;

    if (!reportReason) {
      showToast('Please select a reason for reporting', 'error');
      return;
    }
    if (reportReason === 'Other' && !reportDetails.trim()) {
      showToast('Please add a few details explaining why you are reporting', 'error');
      return;
    }

    try {
      await submitReport({
        listingId: listing.id,
        listingTitle: listing.title,
        sellerId: listing.sellerId,
        reporterId: user.id,
        reporterName: user.name || 'Anonymous Student',
        reason: reportReason,
        details: reportDetails.trim(),
      });
      setShowReportModal(false);
      setAlreadyReported(true);
      showToast('Thanks — your report has been submitted for review.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to submit report. Please try again.';
      showToast(msg, 'error');
    }
  };

  return {
    showReportModal,
    setShowReportModal,
    reportReason,
    setReportReason,
    reportDetails,
    setReportDetails,
    alreadyReported,
    checkingReportStatus,
    submittingReport,
    handleOpenReportModal,
    handleSubmitReport,
  };
}
