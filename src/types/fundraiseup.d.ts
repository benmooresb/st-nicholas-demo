declare global {
  interface Window {
    FundraiseUp?: {
      on: (event: string, cb: (data: unknown) => void) => void;
      openCheckout: (campaignId: string) => void;
    };
  }
}

export {};
