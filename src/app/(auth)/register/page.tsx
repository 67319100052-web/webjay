'use client';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  useAuth,
  useFirestore,
  useUser,
  initiateEmailSignUp,
  setDocumentNonBlocking,
} from "@/firebase";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdmin } from "@/hooks/useAdmin";

const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

export default function RegisterPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { isAdmin, isAdminLoading } = useAdmin();
  const router = useRouter();
  const { toast } = useToast();
  const [formData, setFormData] = useState<z.infer<typeof formSchema> | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    // This effect creates the user document in Firestore after successful auth.
    if (user && formData && firestore) {
      const [firstName, ...lastName] = formData.name.split(' ');
      
      const userAccount = {
        id: user.uid,
        email: user.email,
        firstName: firstName,
        lastName: lastName.join(' ') || '',
        phoneNumber: user.phoneNumber || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userProfileId: user.uid,
      };

      const userProfile = {
          id: user.uid,
          address: '',
          city: '',
          postalCode: '',
          country: ''
      }

      const accountDocRef = doc(firestore, 'users', user.uid, 'userAccounts', user.uid);
      setDocumentNonBlocking(accountDocRef, userAccount, { merge: true });

      const profileDocRef = doc(firestore, 'users', user.uid, 'userProfiles', user.uid);
      setDocumentNonBlocking(profileDocRef, userProfile, { merge: true });

      const isAdminUser = user.email === 'admin@thaideliv.com';
      if (isAdminUser) {
        const adminRoleDocRef = doc(firestore, 'roles_admin', user.uid);
        // The content of the document does not matter for admin role, only its existence.
        setDocumentNonBlocking(adminRoleDocRef, {}, { merge: true });
      }
      
      setFormData(null); // Prevent re-running this effect
      if (isAdminUser) {
        router.push('/dashboard');
      } else {
        router.push('/');
      }
    }
  }, [user, formData, firestore, router]);

  useEffect(() => {
    const isLoading = isUserLoading || isAdminLoading;
    // This effect redirects already logged-in users.
    if (!isLoading && user && !formData) {
        if (isAdmin) {
            router.push('/dashboard');
        } else {
            router.push('/');
        }
    }
  }, [user, isUserLoading, isAdmin, isAdminLoading, router, formData]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!auth) return;
    setFormData(values);
    initiateEmailSignUp(auth, values.email, values.password, (error) => {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message,
      });
      form.formState.isSubmitting && form.reset();
      setFormData(null);
    });
  };

  const isLoading = isUserLoading || isAdminLoading;
  if (isLoading || (!isLoading && user && !formData)) {
    return (
       <div className="flex items-center justify-center min-h-screen">
         <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle><Skeleton className="h-8 w-3/4" /></CardTitle>
              <CardDescription><Skeleton className="h-4 w-1/2" /></CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
               <div className="grid gap-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="grid gap-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-10 w-full" />
              </div>
               <div className="grid gap-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-10 w-full" />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
                <Skeleton className="h-10 w-full" />
            </CardFooter>
          </Card>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="space-y-1 text-center">
        <div className="flex justify-center items-center gap-2">
            <UtensilsCrossed className="h-7 w-7 text-primary" />
            <CardTitle className="text-2xl font-bold">ThaiDeLiv</CardTitle>
        </div>
        <CardDescription>Create your account to start ordering</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="grid gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="m@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="grid gap-2">
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Creating Account...' : 'Create Account'}
            </Button>
            <div className="text-center text-sm">
              Already have an account?{" "}
              <Link href="/login" className="underline">
                Sign in
              </Link>
            </div>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
