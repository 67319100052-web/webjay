'use client';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Users,
  Utensils,
  Store,
  Settings,
  Bell,
  UtensilsCrossed,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUser } from "@/firebase";
import { useAdmin } from "@/hooks/useAdmin";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const { isAdmin, isAdminLoading } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  const isLoading = isUserLoading || isAdminLoading;

  // For this app, we'll consider any authenticated non-admin user a restaurant owner for dashboard purposes.
  const isRestaurantOwner = user && !isAdmin;

  if (isLoading) {
    return (
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarHeader className="border-b">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-6 h-6 text-primary" />
                <h2 className="text-lg font-semibold tracking-tight">
                  ThaiDeLiv
                </h2>
              </div>
            </SidebarHeader>
            <div className="flex flex-col gap-2 p-4">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
            </div>
          </SidebarContent>
          <SidebarFooter className="border-t p-2">
             <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex flex-col gap-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                </div>
            </div>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <Skeleton className="h-8 w-8 sm:hidden" />
            <div className="flex-1">
                <Skeleton className="h-6 w-32" />
            </div>
          </header>
          <main className="flex flex-1 items-center justify-center">
            <p className="text-muted-foreground">Loading dashboard...</p>
          </main>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  const getDashboardTitle = () => {
    if (pathname.includes('/add-dish')) return 'เพิ่มเมนูใหม่';
    if (pathname.startsWith('/dashboard/admin/edit-restaurant')) return 'แก้ไขร้านอาหาร';
    if (pathname === '/dashboard/admin/add-restaurant') return 'เพิ่มร้านอาหารใหม่';
    if (pathname.startsWith('/dashboard/admin/restaurants')) return 'จัดการร้านอาหาร';
    if (pathname.startsWith('/dashboard/admin/users')) return 'จัดการผู้ใช้งาน';
    if (pathname.startsWith('/dashboard/admin/settings')) return 'ตั้งค่าเว็บไซต์';
    if (pathname.startsWith('/dashboard/admin')) return 'แดชบอร์ดผู้ดูแล';
    if (pathname.startsWith('/dashboard/restaurant')) return 'แดชบอร์ดร้านอาหาร';
    return 'แดชบอร์ด';
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarHeader className="border-b">
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="w-6 h-6 text-primary" />
              <h2 className="text-lg font-semibold tracking-tight">
                ThaiDeLiv
              </h2>
            </div>
          </SidebarHeader>

          {isAdmin && (
            <SidebarGroup>
              <SidebarGroupLabel>ผู้ดูแลระบบ</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === '/dashboard/admin'}>
                    <Link href="/dashboard/admin">
                      <LayoutDashboard />
                      แดชบอร์ด
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname.startsWith('/dashboard/admin/restaurants') || pathname === '/dashboard/admin/add-restaurant' || pathname.startsWith('/dashboard/admin/edit-restaurant')}>
                    <Link href="/dashboard/admin/restaurants">
                      <Store />
                      ร้านอาหาร
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname.startsWith('/dashboard/admin/users')}>
                    <Link href="/dashboard/admin/users">
                      <Users />
                      ผู้ใช้งาน
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname.startsWith('/dashboard/admin/settings')}>
                    <Link href="/dashboard/admin/settings">
                      <Settings />
                      ตั้งค่า
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          )}

          {isRestaurantOwner && (
            <SidebarGroup>
              <SidebarGroupLabel>ร้านอาหาร</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === '/dashboard/restaurant'}>
                    <Link href="/dashboard/restaurant">
                      <LayoutDashboard />
                      ภาพรวม
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="#">
                      <Utensils />
                      เมนู
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="#">
                      <Settings />
                      โปรไฟล์
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          )}
        </SidebarContent>

        <SidebarFooter className="border-t">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.photoURL ?? undefined} />
              <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{user?.email}</span>
              <span className="text-xs text-muted-foreground">{isAdmin ? 'ผู้ดูแลระบบ' : 'เจ้าของร้านอาหาร'}</span>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <SidebarTrigger className="sm:hidden" />
          <div className="flex-1">
            <h1 className="font-semibold text-lg">{getDashboardTitle()}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-8 w-8">
              <Bell className="h-4 w-4" />
              <span className="sr-only">Toggle notifications</span>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">
                ดูเว็บไซต์
              </Link>
            </Button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:px-6 sm:py-0">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
