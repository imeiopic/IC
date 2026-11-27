export const PINCH_IN_CATALOG = [
  { id: 'coffee', name: 'Coffee', amountCents: 1000 },
  { id: 'lunch', name: 'Lunch', amountCents: 2000 },
  { id: 'dinner', name: 'Dinner', amountCents: 5000 },
  { id: 'night-out', name: 'Night out', amountCents: 10000 },
] as const;

export function getPinchInItem(id: unknown) {
  return PINCH_IN_CATALOG.find((item) => item.id === id);
}

export function pinchInCardFeeCents(amountCents: number) {
  return Math.round(amountCents * 15 / 1000);
}
