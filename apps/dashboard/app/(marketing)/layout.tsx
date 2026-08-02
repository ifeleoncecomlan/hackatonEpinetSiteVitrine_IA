import * as React from 'react';

import { MarketingHeader } from '@/components/marketing/header';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <MarketingHeader />
      <main>{children}</main>
    </div>
  );
}
