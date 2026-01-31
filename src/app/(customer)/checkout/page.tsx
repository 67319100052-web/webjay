'use client';

import { useCart } from "@/context/CartProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { HandCoins, Landmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import React, { useEffect, useState } from "react";
import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from "@/firebase";
import { collection, doc, setDoc, updateDoc } from "firebase/firestore";

const formSchema = z.object({
  name: z.string().min(1, "Name is required."),
  address: z.string().min(1, "Address is required."),
  city: z.string().min(1, "City is required."),
  postalCode: z.string().min(5, "Postal code is required.").max(5, "Invalid postal code."),
  paymentMethod: z.enum(["cod", "transfer"], {
    required_error: "กรุณาเลือกวิธีชำระเงิน",
  }),
});

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart, restaurantInfo } = useCart();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [isProcessing, setIsProcessing] = useState(false);
  
  const deliveryFee = 50;
  const total = cartTotal + deliveryFee;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      address: "",
      city: "",
      postalCode: "",
      paymentMethod: "cod",
    },
  });

  useEffect(() => {
    // Redirect if cart is empty, but not while processing an order.
    if (!isProcessing && cartItems.length === 0) {
      router.replace('/');
    }
  }, [cartItems, router, isProcessing]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!firestore || !user || !restaurantInfo) {
      toast({
        variant: "destructive",
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถดำเนินการสั่งซื้อได้ กรุณาเข้าสู่ระบบและลองอีกครั้ง",
      });
      return;
    }
    
    setIsProcessing(true);

    const newOrderRef = doc(collection(firestore, 'orders'));
    const userProfileRef = doc(firestore, 'users', user.uid, 'userProfiles', user.uid);
    
    const orderData = {
      id: newOrderRef.id,
      userId: user.uid,
      restaurantId: restaurantInfo.id,
      restaurantName: restaurantInfo.name,
      items: cartItems.map(item => ({ id: item.id.toString(), name: item.name, price: item.price, quantity: item.quantity, imageId: item.imageId })),
      deliveryAddress: values,
      subtotal: cartTotal,
      deliveryFee: deliveryFee,
      total: total,
      status: 'Confirmed' as const,
      createdAt: new Date().toISOString(),
      riderId: null,
    };

    try {
      // Wait for writes to complete on the server.
      await setDoc(newOrderRef, orderData);
      await updateDoc(userProfileRef, { mostRecentOrderId: newOrderRef.id });

      toast({
        title: "สั่งซื้อสำเร็จ!",
        description: "ขอบคุณสำหรับการสั่งซื้อ กำลังนำคุณไปยังหน้าหลัก...",
      });
      
      clearCart();
      
      router.push('/');

    } catch (error) {
      // This will now properly catch permission errors on write.
      const permissionError = new FirestorePermissionError({
        path: newOrderRef.path,
        operation: 'create',
        requestResourceData: orderData,
      });
      errorEmitter.emit('permission-error', permissionError);
      
      toast({
        variant: "destructive",
        title: "เกิดข้อผิดพลาดในการสั่งซื้อ",
        description: "ไม่สามารถบันทึกข้อมูลการสั่งซื้อได้ กรุณาลองใหม่อีกครั้ง",
      });
      setIsProcessing(false);
    }
  };

  if (cartItems.length === 0 && !isProcessing) {
    return (
      <div className="container mx-auto py-12 text-center">
        <h1 className="text-2xl font-bold">ตะกร้าของคุณว่างเปล่า</h1>
        <p className="text-muted-foreground">กำลังนำคุณกลับไปที่หน้าแรก...</p>
      </div>
    );
  }

  return (
    <div className="bg-secondary/30 min-h-[calc(100vh-theme(spacing.14))]">
      <div className="container mx-auto py-12 px-4 md:px-6">
        <h1 className="text-3xl font-bold tracking-tight text-center font-headline mb-8">ชำระเงิน</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <Card>
                  <CardHeader>
                    <CardTitle>ข้อมูลการจัดส่ง</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ชื่อ-นามสกุล</FormLabel>
                          <FormControl>
                            <Input placeholder="สมชาย ใจดี" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ที่อยู่</FormLabel>
                          <FormControl>
                            <Input placeholder="123 ถนนสุขุมวิท" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>เมือง/จังหวัด</FormLabel>
                            <FormControl>
                              <Input placeholder="กรุงเทพมหานคร" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="postalCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>รหัสไปรษณีย์</FormLabel>
                            <FormControl>
                              <Input placeholder="10110" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>วิธีชำระเงิน</CardTitle>
                    <CardDescription>เลือกช่องทางการชำระเงินของคุณ</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="grid grid-cols-1 md:grid-cols-2 gap-4"
                            >
                              <FormItem>
                                <FormControl>
                                  <RadioGroupItem value="cod" id="cod" className="peer sr-only" />
                                </FormControl>
                                <Label
                                  htmlFor="cod"
                                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                >
                                  <HandCoins className="mb-3 h-6 w-6" />
                                  เก็บเงินปลายทาง
                                </Label>
                              </FormItem>
                              <FormItem>
                                <FormControl>
                                  <RadioGroupItem value="transfer" id="transfer" className="peer sr-only" />
                                </FormControl>
                                <Label
                                  htmlFor="transfer"
                                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                >
                                  <Landmark className="mb-3 h-6 w-6" />
                                  โอนเงิน
                                </Label>
                              </FormItem>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting || isProcessing}>
                  {isProcessing ? 'กำลังยืนยันคำสั่งซื้อ...' : `ยืนยันคำสั่งซื้อ (฿${total.toFixed(2)})`}
                </Button>
              </form>
            </Form>
          </div>
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>สรุปรายการสั่งซื้อ</CardTitle>
                <CardDescription>จากร้าน: {restaurantInfo?.name}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {cartItems.map(item => {
                  const image = PlaceHolderImages.find(img => img.id === item.imageId);
                  return (
                    <div key={item.id.toString()} className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <Image
                          src={item.imageUrl || image?.imageUrl || `https://picsum.photos/seed/${item.id}/80/80`}
                          alt={image?.description || item.name}
                          width={64}
                          height={64}
                          className="rounded-md object-cover"
                        />
                        <div>
                          <p className="font-semibold">{item.name}</p>
                          <p className="text-sm text-muted-foreground">จำนวน: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-medium shrink-0">฿{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  );
                })}
                <Separator />
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <p className="text-muted-foreground">ราคาสินค้า</p>
                    <p>฿{cartTotal.toFixed(2)}</p>
                  </div>
                  <div className="flex justify-between">
                    <p className="text-muted-foreground">ค่าจัดส่ง</p>
                    <p>฿{deliveryFee.toFixed(2)}</p>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <p>ยอดรวม</p>
                    <p>฿{total.toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
