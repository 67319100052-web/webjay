'use client';

import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export function useAdmin() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const adminRoleDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'roles_admin', user.uid);
  }, [user, firestore]);

  const { data: adminDoc, isLoading: isAdminDocLoading } = useDoc(adminRoleDocRef);

  const isAdmin = !!adminDoc;
  const isAdminLoading = isUserLoading || (!!user && isAdminDocLoading);

  return { isAdmin, isAdminLoading };
}
