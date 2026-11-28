import * as React from 'react';
import { Metadata } from 'next';
import { StoreHeader } from '@/components/layout/store-header';
import { StoreFooter } from '@/components/layout/store-footer';
import { CheckoutView } from '@/components/modules/checkout/CheckoutView';
import { AlertTriangle } from 'lucide-react';

// Codes come from GET /api/checkout/handoff/redirect, which bounces here on failure.
const HANDOFF_ERROR_MESSAGES: Record<string, { title: string; body: string }> = {
  FORBIDDEN: {
    title: 'This dispensary handoff is no longer open in this browser',
    body: 'If you already continued to the dispensary, your order is with them. Sign in to see your order history, or add products again to start a new order.',
  },
  NOT_FOUND: {
    title: 'We could not find that order',
    body: 'The order link may be incomplete. Add products again to start a new order.',
  },
  HOST_NOT_ALLOWED: {
    title: "This dispensary's checkout link is not verified yet",
    body: 'For your safety we only send orders to verified dispensary sites. Choose another partner dispensary below.',
  },
  PROVIDER_CONFIGURATION_ERROR: {
    title: 'This dispensary cannot accept online handoffs right now',
    body: 'Choose another partner dispensary below, or try again later.',
  },
};
const DEFAULT_HANDOFF_ERROR = {
  title: 'We could not hand your order to the dispensary',
  body: 'Please try again. If it keeps failing, choose another partner dispensary.',
};

export const metadata: Metadata = {
  title: 'Cannabis Order Checkout — Owtlet™',
  description:
    'Multi-dispensary fulfillment, pickup, and delivery routing across licensed New York retail partners.',
};

export default function CheckoutPage({
  searchParams,
}: {
  searchParams?: { handoffError?: string };
}) {
  const handoffError = searchParams?.handoffError
    ? HANDOFF_ERROR_MESSAGES[searchParams.handoffError] ?? DEFAULT_HANDOFF_ERROR
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <StoreHeader />

      <main className="flex-1 py-8 sm:py-12">
        <div className="mx-auto max-w-content px-4 sm:px-7">
          {handoffError ? (
            <div
              role="alert"
              data-testid="handoff-error-banner"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 sm:p-5"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">{handoffError.title}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{handoffError.body}</p>
              </div>
            </div>
          ) : null}
          <CheckoutView />
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
