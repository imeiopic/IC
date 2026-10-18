export type IoDCallbackStatus = 'success' | 'cancel' | 'pending';

export interface IoDCallbackState {
  status: IoDCallbackStatus;
  message: string;
  sessionId?: string;
}

export const getIoDCallbackState = (query: Record<string, string | string[] | null | undefined> = {}): IoDCallbackState => {
  const rawStatus = typeof query.status === 'string'
    ? query.status.toLowerCase()
    : typeof query.state === 'string'
      ? query.state.toLowerCase()
      : '';

  const sessionId = typeof query.session_id === 'string'
    ? query.session_id
    : typeof query.sessionId === 'string'
      ? query.sessionId
      : '';

  const paymentIntent = typeof query.payment_intent === 'string' ? query.payment_intent : '';
  const successFlag = typeof query.success === 'string' ? query.success.toLowerCase() : '';

  if (['success', 'succeeded', 'completed', 'paid'].includes(rawStatus) || successFlag === 'true' || Boolean(sessionId) || Boolean(paymentIntent)) {
    return {
      status: 'success',
      message: 'PAYMENT_CONFIRMED',
      sessionId: sessionId || paymentIntent || undefined,
    };
  }

  if (['cancel', 'canceled', 'failed', 'error'].includes(rawStatus)) {
    return {
      status: 'cancel',
      message: 'PAYMENT_CANCELLED',
      sessionId: sessionId || undefined,
    };
  }

  return {
    status: 'pending',
    message: 'PAYMENT_STATUS_PENDING',
    sessionId: sessionId || undefined,
  };
};
