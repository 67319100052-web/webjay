"use client"

import Link from "next/link";
import { UtensilsCrossed, ShoppingCart, LogOut, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { useAdmin } from "@/hooks/useAdmin";
import { signOut } from "firebase/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { doc } from "firebase/firestore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCart } from "@/context/CartProvider";
import { CartSheet } from "./CartSheet";
import { Badge } from "../ui/badge";


export default function Header() {
  const { user, isUserLoading } = useUser();
  const { isAdmin, isAdminLoading } = useAdmin();
  const auth = useAuth();
  const firestore = useFirestore();
  const { cartCount, toggleCart } = useCart();

  const userAccountRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid, 'userAccounts', user.uid);
  }, [user, firestore]);

  const { data: userAccount, isLoading: isUserAccountLoading } = useDoc(userAccountRef);

  const handleLogout = () => {
    if (auth) {
      signOut(auth);
    }
  };

  const isLoading = isUserLoading || isAdminLoading || (user && isUserAccountLoading);
  const firstName = userAccount?.firstName;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <Link href="/" className="flex items-center gap-2 mr-6">
          <UtensilsCrossed className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg">ThaiDeLiv</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm flex-1">
          <Link
            href="/"
            className="transition-colors hover:text-foreground/80 text-foreground"
          >
            Home
          </Link>
          <Link
            href="/#restaurants"
            className="transition-colors hover:text-foreground/80 text-foreground/60"
          >
            Restaurants
          </Link>
        </nav>
        <div className="flex items-center justify-end gap-4">
          <div className="relative">
            <Button variant="ghost" size="icon" onClick={toggleCart}>
              <ShoppingCart className="h-5 w-5" />
              <span className="sr-only">Shopping Cart</span>
            </Button>
            {cartCount > 0 && (
                 <Badge
                    variant="destructive"
                    className="absolute -top-2 -right-2 h-5 w-5 justify-center p-0"
                  >
                    {cartCount}
                  </Badge>
            )}
          </div>
          

          {isLoading ? (
             <Skeleton className="h-9 w-28" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" className="relative h-auto px-3 py-1.5 flex items-center gap-3">
                   <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.photoURL ?? undefined} />
                      <AvatarFallback>{firstName ? firstName.charAt(0) : user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="text-left hidden md:block">
                        <div className="text-xs text-muted-foreground">สวัสดี</div>
                        <div className="font-medium -mt-1">{firstName ? `${firstName}` : user.email}</div>
                    </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{userAccount?.firstName ? `${userAccount?.firstName} ${userAccount?.lastName}` : 'Welcome'}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                 <DropdownMenuItem asChild>
                     <Link href={isAdmin ? "/dashboard/admin" : "/dashboard/restaurant"}>
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                   </DropdownMenuItem>
                 <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
             <Button asChild>
                <Link href="/login">
                  Login
                </Link>
              </Button>
          )}
        </div>
      </div>
      <CartSheet />
    </header>
  );
}
