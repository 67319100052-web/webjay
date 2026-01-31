'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/hooks/useAdmin';
import { useUser } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { isAdmin, isAdminLoading } = useAdmin();

  const isLoading = isUserLoading || isAdminLoading;

  useEffect(() => {
    if (!isLoading) {
      if (isAdmin) {
        router.replace('/dashboard/admin');
      } else if (user) {
        // If logged in but not an admin, assume restaurant owner
        router.replace('/dashboard/restaurant');
      }
      // If no user, the layout should already be redirecting to /login
    }
  }, [isLoading, isAdmin, user, router]);

  // Render a loading state while we determine the user's role
  return (
    <div className="flex flex-col items-center justify-center h-full">
        <Card className="w-full max-w-2xl text-center">
            <CardHeader>
                <CardTitle className="text-3xl font-bold">
                    <Skeleton className="h-9 w-3/4 mx-auto" />
                </CardTitle>
                <CardDescription>
                    <Skeleton className="h-5 w-1/2 mx-auto mt-2" />
                </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center gap-4">
                 <Skeleton className="h-12 w-48" />
                 <Skeleton className="h-12 w-56" />
            </CardContent>
        </Card>
    </div>
  );
}
