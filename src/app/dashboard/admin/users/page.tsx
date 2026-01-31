'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, collectionGroup } from "firebase/firestore";
import { useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";

type UserAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
};

type UserWithRole = UserAccount & {
  role: 'Admin' | 'Restaurant Owner' | 'User';
};

export default function AdminUsersPage() {
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collectionGroup(firestore, 'userAccounts');
  }, [firestore]);

  const adminsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'roles_admin');
  }, [firestore]);

  const restaurantsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'restaurants');
  }, [firestore]);

  const { data: userAccounts, isLoading: isLoadingUsers } = useCollection<UserAccount>(usersQuery);
  const { data: adminRoles, isLoading: isLoadingAdmins } = useCollection(adminsQuery);
  const { data: restaurants, isLoading: isLoadingRestaurants } = useCollection(restaurantsQuery);

  const isLoading = isLoadingUsers || isLoadingAdmins || isLoadingRestaurants;

  const usersWithRoles = useMemo((): UserWithRole[] | null => {
    if (!userAccounts || !adminRoles || !restaurants) {
      return null;
    }

    const adminIds = new Set(adminRoles.map(role => role.id));
    const ownerIds = new Set(restaurants.map(r => r.ownerId));

    return userAccounts.map(user => {
      let role: UserWithRole['role'] = 'User';
      if (adminIds.has(user.id)) {
        role = 'Admin';
      } else if (ownerIds.has(user.id)) {
        role = 'Restaurant Owner';
      }
      return { ...user, role };
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [userAccounts, adminRoles, restaurants]);

  const formatDate = (isoString: string) => {
    if (!isoString) return 'N/A';
    try {
      return new Date(isoString).toLocaleDateString('en-CA'); // YYYY-MM-DD
    } catch (e) {
      return 'Invalid Date';
    }
  };
  
  const getBadgeVariant = (role: UserWithRole['role']): BadgeProps['variant'] => {
    switch (role) {
      case 'Admin': return 'default';
      case 'Restaurant Owner': return 'outline';
      case 'User': return 'secondary';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
             <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Manage Users</h2>
                    <p className="text-muted-foreground">View and manage all users on the platform.</p>
                </div>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>All Users</CardTitle>
                    <CardDescription>
                        {isLoading ? 'Loading users...' : `A total of ${usersWithRoles?.length || 0} users found.`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead className="text-right">Date Joined</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 4 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-5 w-24" /></TableCell>
                                </TableRow>
                                ))
                            ) : usersWithRoles && usersWithRoles.length > 0 ? (
                                usersWithRoles.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'N/A'}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        <Badge variant={getBadgeVariant(user.role)}>
                                            {user.role}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">{formatDate(user.createdAt)}</TableCell>
                                </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    No users found.
                                </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
