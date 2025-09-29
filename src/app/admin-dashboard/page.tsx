

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { PageTitle } from '@/components/game/PageTitle';

// This component now acts as a redirector to the new /super-admin page.
export default function AdminDashboardPage() {
  const router = useRouter();

  useEffect(() => {
    // Immediately redirect to the new super admin page
    router.replace('/super-admin');
  }, [router]);

  return (
    <div className="space-y-8">
      <PageTitle title="Admin Dashboard" />
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-muted-foreground">Redirecting to new Super Admin dashboard...</p>
      </div>
    </div>
  );
}
