export const getPeerAsset = (tier: number | string | null | undefined): string => {
  const val = Number(tier ?? 0);

  if (!Number.isFinite(val) || val <= 0) return '/images/1$.jpg';
  if (val >= 1000) return '/images/1000$.jpg';
  if (val >= 100) return '/images/100$.jpg';
  if (val >= 10) return '/images/10$.jpg';
  return '/images/1$.jpg';
};

export const getStatusClass = (status?: string | null): string => {
  return status === 'SYMMETRY_GRANTED' ? 'text-emerald-500' : 'text-info';
};

export const normalizeNodeId = (value?: string | null): string => {
  return (value ?? '').trim().toLowerCase();
};

export const isTransferAmountValid = (amount: number | string | null | undefined): boolean => {
  const numericValue = Number(amount);
  return Number.isFinite(numericValue) && numericValue > 0;
};
