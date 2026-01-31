'use client';

import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Phone, Utensils } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Stepper } from "@/components/ui/stepper";
import { useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import React, { useState, useEffect } from "react";

type OrderStatus = 'Confirmed' | 'Preparing' | 'Out for Delivery' | 'Delivered' | 'Cancelled';

const getSteps = (status: OrderStatus) => {
  const allSteps = [
    { title: "รับออเดอร์", description: "ร้านค้าได้รับออเดอร์ของคุณแล้ว", status: "upcoming" as const },
    { title: "กำลังจัดเตรียม", description: "ร้านค้ากำลังเตรียมอาหารของคุณ", status: "upcoming" as const },
    { title: "กำลังจัดส่ง", description: "ไรเดอร์กำลังนำอาหารไปส่ง", status: "upcoming" as const },
    { title: "จัดส่งแล้ว", description: "คุณได้รับอาหารเรียบร้อยแล้ว", status: "upcoming" as const },
  ];

  if (status === 'Cancelled') {
    return [{ title: 'ยกเลิกออเดอร์', description: 'ออเดอร์นี้ถูกยกเลิกแล้ว', status: 'current' as const }];
  }

  let currentIndex = -1;
  switch (status) {
    case 'Confirmed': currentIndex = 0; break;
    case 'Preparing': currentIndex = 1; break;
    case 'Out for Delivery': currentIndex = 2; break;
    case 'Delivered': currentIndex = 3; break;
  }

  return allSteps.map((step, index) => {
    if (index < currentIndex) {
      return { ...step, status: 'completed' as const };
    }
    if (index === currentIndex) {
      return { ...step, status: 'current' as const };
    }
    return step;
  });
};

const TrackOrderSkeleton = () => (
    <div className="bg-secondary/50 min-h-[calc(100vh-theme(spacing.14))]">
        <div className="container mx-auto py-12 px-4 md:px-6">
            <div className="mb-8 text-center">
                <Skeleton className="h-9 w-72 mx-auto" />
                <Skeleton className="h-5 w-56 mx-auto mt-2" />
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <Card><CardHeader><Skeleton className="h-6 w-32" /><Skeleton className="h-4 w-40 mt-2" /></CardHeader><CardContent><div className="space-y-4">{Array.from({length: 4}).map((_, i) => (<div key={i} className="flex gap-4"><Skeleton className="h-8 w-8 rounded-full" /><div className="space-y-2"><Skeleton className="h-5 w-24" /><Skeleton className="h-4 w-32" /></div></div>))}</div></CardContent></Card>
                    <Card><CardHeader><Skeleton className="h-6 w-32" /></CardHeader><CardContent className="flex items-center gap-4"><Skeleton className="h-16 w-16 rounded-full" /><div className="space-y-2"><Skeleton className="h-5 w-24" /><Skeleton className="h-4 w-20" /></div></CardContent><CardFooter><Skeleton className="h-10 w-full" /></CardFooter></Card>
                </div>
                <div className="lg:col-span-2 space-y-8">
                    <Card className="overflow-hidden"><Skeleton className="h-[400px] lg:h-[530px] w-full" /></Card>
                    <Card><CardHeader><Skeleton className="h-6 w-40" /></CardHeader><CardContent><div className="space-y-4">{Array.from({length: 2}).map((_,i) => (<div key={i} className="flex justify-between items-center"><div className="flex items-center gap-4"><Skeleton className="h-16 w-16 rounded-md" /><div className="space-y-2"><Skeleton className="h-5 w-24" /><Skeleton className="h-4 w-16" /></div></div><Skeleton className="h-6 w-20" /></div>))}<Separator className="my-4" /><div className="flex justify-between"><Skeleton className="h-7 w-24" /><Skeleton className="h-7 w-28" /></div></div></CardContent></Card>
                </div>
             </div>
        </div>
    </div>
)


export default function TrackOrderPage() {
    const firestore = useFirestore();
    const params = useParams<{ orderId: string }>();
    const { orderId } = params;

    // State to hold data from sessionStorage as a fallback for initial render
    const [initialData, setInitialData] = useState<any | null>(null);

    // On first render, try to load initial data from sessionStorage
    useEffect(() => {
        try {
            const storedData = sessionStorage.getItem(`order-data-${orderId}`);
            if (storedData) {
                setInitialData(JSON.parse(storedData));
                // Clean up immediately after use
                sessionStorage.removeItem(`order-data-${orderId}`);
            }
        } catch (e) {
            console.error("Could not load initial order data from session storage.", e);
        }
    }, [orderId]);


    const orderDocRef = useMemoFirebase(() => {
        if (!firestore || !orderId) return null;
        return doc(firestore, 'orders', orderId);
    }, [firestore, orderId]);

    // useDoc will fetch live data and handle real-time updates
    const { data: liveOrderData, isLoading: isOrderLoading } = useDoc(orderDocRef);
    
    // Determine the data to display: prefer live data, but fall back to initial data.
    const orderData = liveOrderData || initialData;
    
    // Determine loading and rider states based on the available data
    const isLoading = isOrderLoading && !orderData;
    const riderId = orderData?.riderId;


    const riderDocRef = useMemoFirebase(() => {
        if (!firestore || !riderId) return null;
        return doc(firestore, 'riders', riderId);
    }, [firestore, riderId]);

    const { data: riderData, isLoading: isRiderLoading } = useDoc(riderDocRef);

    const mapImage = PlaceHolderImages.find(img => img.id === 'map-placeholder');
    
    if (isLoading) {
        return <TrackOrderSkeleton />;
    }

    if (!orderData) {
        return notFound();
    }

    const steps = getSteps(orderData.status as OrderStatus);
    const estimatedDeliveryTime = new Date(orderData.createdAt);
    estimatedDeliveryTime.setMinutes(estimatedDeliveryTime.getMinutes() + 45); // Add 45 mins for delivery


    return (
        <div className="bg-secondary/50 min-h-[calc(100vh-theme(spacing.14))]">
            <div className="container mx-auto py-12 px-4 md:px-6">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold tracking-tight font-headline">ติดตามออเดอร์</h1>
                    <p className="text-muted-foreground">รหัสออเดอร์: <span className="font-mono text-foreground font-semibold">{orderId}</span></p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>สถานะออเดอร์</CardTitle>
                                <CardDescription>คาดว่าจะได้รับ: {estimatedDeliveryTime.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Stepper steps={steps} />
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>ไรเดอร์ของคุณ</CardTitle>
                            </CardHeader>
                            {riderData ? (
                                <>
                                <CardContent className="flex items-center gap-4">
                                    <Avatar className="h-16 w-16">
                                        <AvatarImage src={riderData.avatarUrl} alt={riderData.name} />
                                        <AvatarFallback>{riderData.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{riderData.name}</p>
                                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                            <span>{riderData.rating || 'N/A'}</span>
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button className="w-full">
                                        <Phone className="mr-2 h-4 w-4" />
                                        ติดต่อไรเดอร์
                                    </Button>
                                </CardFooter>
                                </>
                            ) : (
                                <CardContent className="text-center text-muted-foreground py-10">
                                    <p>กำลังค้นหาไรเดอร์...</p>
                                </CardContent>
                            )}
                        </Card>
                    </div>

                    <div className="lg:col-span-2 space-y-8">
                        <Card className="overflow-hidden">
                            <CardContent className="p-0">
                                <Image
                                    src={mapImage?.imageUrl || "https://picsum.photos/seed/301/1200/800"}
                                    alt={mapImage?.description || "Map placeholder"}
                                    width={1200}
                                    height={800}
                                    className="w-full h-[400px] lg:h-[530px] object-cover"
                                    data-ai-hint={mapImage?.imageHint}
                                />
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle>สรุปรายการออเดอร์</CardTitle>
                                <CardDescription>จากร้าน: <Link href={`/restaurants/${orderData.restaurantId}`} className="underline hover:text-primary">{orderData.restaurantName}</Link></CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {orderData.items.map((item: any) => {
                                        const itemImage = PlaceHolderImages.find(img => img.id === item.imageId);
                                        return (
                                            <div key={item.id} className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <Image src={itemImage?.imageUrl || `https://picsum.photos/seed/${item.id}/80/80`} alt={itemImage?.description || item.name} width={64} height={64} className="rounded-md object-cover" data-ai-hint={itemImage?.imageHint} />
                                                    <div>
                                                        <p className="font-semibold">{item.name}</p>
                                                        <p className="text-sm text-muted-foreground">จำนวน: {item.quantity}</p>
                                                    </div>
                                                </div>
                                                <p className="font-semibold">฿{item.price.toFixed(2)}</p>
                                            </div>
                                        )
                                    })}
                                </div>
                                <Separator className="my-4" />
                                 <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <p className="text-muted-foreground">ราคาสินค้า</p>
                                        <p>฿{orderData.subtotal.toFixed(2)}</p>
                                    </div>
                                    <div className="flex justify-between">
                                        <p className="text-muted-foreground">ค่าจัดส่ง</p>
                                        <p>฿{orderData.deliveryFee.toFixed(2)}</p>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between font-bold text-lg">
                                        <p>ยอดรวม</p>
                                        <p>฿{orderData.total.toFixed(2)}</p>
                                    </div>
                                </div>
                                {orderData.status === 'Delivered' && (
                                  <div className="mt-6 text-center border-t pt-6">
                                      <h3 className="font-semibold mb-2">ให้คะแนนออเดอร์นี้</h3>
                                      <p className="text-sm text-muted-foreground mb-4">ช่วยเราพัฒนาด้วยการให้คะแนนประสบการณ์ของคุณ</p>
                                      <Button>ให้คะแนน</Button>
                                  </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
