import type { Payment } from '../domain/status';

/** Форма значка меняется вместе со статусом, чтобы он читался без опоры на цвет. */
export function PaymentIcon({ payment }: { payment: Payment }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      {payment === 'paid' && (
        <>
          <circle cx="10" cy="10" r="9" fill="currentColor" />
          <path d="m5.8 10.4 2.9 2.9 5.6-6" fill="none" stroke="#fff" strokeWidth="2" />
        </>
      )}
      {payment === 'awaiting' && (
        <>
          <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" strokeWidth="2" />
        </>
      )}
      {payment === 'notIssued' && (
        <circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="3.2 3.1"
        />
      )}
    </svg>
  );
}
