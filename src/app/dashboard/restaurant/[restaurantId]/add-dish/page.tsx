'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useFirestore, setDocumentNonBlocking, useDoc, useMemoFirebase, useUser, useAdmin } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import React, { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const formSchema = z.object({
  name: z.string().min(1, "Name is required."),
  description: z.string().min(1, "Description is required."),
  price: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().positive("Price must be a positive number.")
  ),
  imageUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
});

const FormSkeleton = () => (
    <div className="space-y-6">
        <div className="space-y-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-10 w-full" /></div>
        <div className="space-y-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-20 w-full" /></div>
        <div className="space-y-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-10 w-1/2" /></div>
        <div className="space-y-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-10 w-full" /></div>
        <div className="flex justify-end gap-2 pt-4">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
        </div>
    </div>
)

export default function AddDishPage() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const params = useParams<{ restaurantId: string }>();
  const { restaurantId } = params;
  const { toast } = useToast();
  const { isAdmin, isAdminLoading } = useAdmin();

  const restaurantDocRef = useMemoFirebase(() => {
    if (!firestore || !restaurantId) return null;
    return doc(firestore, 'restaurants', restaurantId);
  }, [firestore, restaurantId]);

  const { data: restaurant, isLoading: isRestaurantLoading } = useDoc(restaurantDocRef);
  
  const isOwner = user && restaurant && user.uid === restaurant.ownerId;
  const canManage = isAdmin || isOwner;
  const isLoading = isUserLoading || isAdminLoading || isRestaurantLoading;

  useEffect(() => {
    if (!isLoading && !canManage) {
        toast({
            variant: 'destructive',
            title: 'Permission Denied',
            description: "You don't have permission to add dishes to this restaurant."
        });
        router.push(`/restaurants/${restaurantId}`);
    }
  }, [isLoading, canManage, restaurant, router, restaurantId, toast]);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      imageUrl: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!firestore || !restaurant) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Restaurant data not found or firestore is unavailable.",
      });
      return;
    }

    const dishesColRef = collection(firestore, 'restaurants', restaurantId, 'dishes');
    const newDishRef = doc(dishesColRef);

    const newDishData = {
      id: newDishRef.id,
      name: values.name,
      description: values.description,
      price: values.price,
      restaurantId: restaurantId,
      ownerId: restaurant.ownerId,
      imageId: values.imageUrl ? '' : `food-${Math.floor(Math.random() * 16) + 1}`,
      imageUrl: values.imageUrl || "",
    };

    setDocumentNonBlocking(newDishRef, newDishData, {});

    toast({
      title: "Dish Added",
      description: `${values.name} has been added to the menu.`,
    });
    router.push(`/restaurants/${restaurantId}`);
  };
  
   if (isLoading || !restaurant) {
    return (
        <Card className="max-w-3xl mx-auto">
            <CardHeader>
                <CardTitle><Skeleton className="h-8 w-48" /></CardTitle>
                <CardDescription><Skeleton className="h-5 w-80" /></CardDescription>
            </CardHeader>
            <CardContent>
                <FormSkeleton />
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Add New Dish</CardTitle>
        <CardDescription>Fill out the form to add a new dish to &quot;{restaurant.name}&quot;.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dish Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Pad Thai" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="A short description of the dish." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Price (THB)</FormLabel>
                <FormControl>
                    <Input type="number" step="0.01" placeholder="120" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        
             <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://images.unsplash.com/..." {...field} />
                  </FormControl>
                  <FormDescription>
                    Optional. If left blank, a random placeholder image will be used.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end gap-2 pt-4">
                 <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
                 <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? 'Adding...' : 'Add Dish'}
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
