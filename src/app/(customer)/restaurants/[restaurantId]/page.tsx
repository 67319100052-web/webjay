'use client';

import Image from "next/image";
import { Star, Clock, PlusCircle, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { notFound, useParams } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useCart, type Dish } from "@/context/CartProvider";
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import React, { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ALL_RESTAURANTS } from "@/lib/restaurant-data";
import { useAdmin } from "@/hooks/useAdmin";
import Link from "next/link";


const MenuItemCard = ({ item, restaurant }: { item: any, restaurant: any }) => {
  const { addToCart } = useCart();
  const image = item.imageId ? PlaceHolderImages.find(img => img.id === item.imageId) : null;
  
  const finalImageUrl = item.imageUrl || image?.imageUrl || `https://picsum.photos/seed/${item.id}/400/300`;
  const imageAlt = item.name || image?.description || "Dish image";
  const imageHint = image?.imageHint;

  const handleAddToCart = () => {
    const restaurantInfo = { id: restaurant.id, name: restaurant.name };
    addToCart(item, restaurantInfo);
  };

  return (
    <Card className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="p-0 relative h-48">
        <Image
          src={finalImageUrl}
          alt={imageAlt}
          fill
          className="object-cover"
          data-ai-hint={imageHint}
        />
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <h3 className="font-semibold text-lg">{item.name}</h3>
        <p className="text-sm text-muted-foreground mt-1 h-10">{item.description}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
        <p className="font-bold text-lg">฿{item.price.toFixed(2)}</p>
        <Button size="sm" onClick={handleAddToCart}>
          <PlusCircle className="mr-2 h-4 w-4" />
          เพิ่ม
        </Button>
      </CardFooter>
    </Card>
  );
};

const RestaurantPageSkeleton = () => (
    <div className="bg-secondary/30">
        <section className="relative w-full h-[40vh]">
            <Skeleton className="w-full h-full" />
            <div className="absolute bottom-0 left-0 right-0 p-8">
                <div className="container mx-auto">
                    <Skeleton className="h-12 w-1/2 mb-2" />
                    <Skeleton className="h-6 w-3/4" />
                    <div className="flex items-center gap-6 mt-4">
                        <Skeleton className="h-6 w-24" />
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-6 w-28" />
                    </div>
                </div>
            </div>
        </section>
        <main className="container mx-auto py-12">
            <Skeleton className="h-8 w-48 mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}>
                        <Skeleton className="h-48 w-full" />
                        <CardContent className="p-4">
                            <Skeleton className="h-6 w-full mb-2" />
                            <Skeleton className="h-4 w-3/4" />
                        </CardContent>
                        <CardFooter className="p-4 pt-0 flex justify-between items-center">
                            <Skeleton className="h-8 w-20" />
                            <Skeleton className="h-9 w-24" />
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </main>
    </div>
);


export default function RestaurantPage() {
  const params = useParams<{ restaurantId: string }>();
  const { restaurantId } = params;
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user } = useUser();
  const { isAdmin } = useAdmin();

  const staticData = React.useMemo(() => {
    const restaurant = ALL_RESTAURANTS.find(r => r.id === restaurantId);
    if (!restaurant) return null;
    return {
      restaurant: restaurant,
      menuItems: (restaurant.menuItems || []).map(item => ({...item, restaurantId: restaurant.id})),
    };
  }, [restaurantId]);

  const restaurantDocRef = useMemoFirebase(() => {
    if (!firestore || !restaurantId || staticData) return null;
    return doc(firestore, 'restaurants', restaurantId);
  }, [firestore, restaurantId, staticData]);

  const { data: firestoreRestaurant, isLoading: isRestaurantLoading } = useDoc(restaurantDocRef);

  const dishesColRef = useMemoFirebase(() => {
    if (!firestore || !restaurantId || staticData) return null;
    return collection(firestore, 'restaurants', restaurantId, 'dishes');
  }, [firestore, restaurantId, staticData]);

  const { data: firestoreDishes, isLoading: areDishesLoading } = useCollection(dishesColRef);

  const restaurant = staticData ? staticData.restaurant : firestoreRestaurant;
  const menuItems = staticData ? staticData.menuItems : (firestoreDishes || []);
  const isLoading = !staticData && (isRestaurantLoading || areDishesLoading);

  const isOwner = user && user.uid === restaurant?.ownerId;
  const canManage = isAdmin || isOwner;


  useEffect(() => {
    if (!isLoading && !restaurant) {
      notFound();
    }
  }, [isLoading, restaurant]);

  const handleShare = async () => {
    if (!restaurant) return;
    const shareData = {
      title: `Check out ${restaurant.name} on ThaiDeLiv!`,
      text: (restaurant as any).description || `Delicious food from ${restaurant.name}`,
      url: window.location.href,
    };
    
    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href);
        toast({
          title: "Link Copied!",
          description: "The restaurant link has been copied to your clipboard.",
        });
      } catch (error) {
        console.error('Error copying URL:', error);
        toast({
          variant: "destructive",
          title: "Failed to Copy",
          description: "Could not copy the link. Please try again.",
        });
      }
    }
  };

  if (isLoading || !restaurant) {
    return <RestaurantPageSkeleton />;
  }

  const placeholderImage = restaurant.imageId ? PlaceHolderImages.find(img => img.id === restaurant.imageId) : null;
  const imageUrl = restaurant.imageUrl || placeholderImage?.imageUrl || `https://picsum.photos/seed/${restaurant.id}/1200/400`;
  const imageAlt = restaurant.name || placeholderImage?.description || "Restaurant image";
  const imageHint = placeholderImage?.imageHint;

  return (
    <div className="bg-secondary/30">
      <section className="relative w-full h-[40vh]">
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          className="object-cover brightness-75"
          data-ai-hint={imageHint}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="container mx-auto">
            <div className="flex items-start md:items-center justify-between gap-4 flex-col md:flex-row">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold font-headline">{restaurant.name}</h1>
                <p className="max-w-2xl mt-2 text-lg text-neutral-200">{(restaurant as any).description}</p>
              </div>
              <Button variant="outline" className="bg-transparent text-white border-white hover:bg-white/10 shrink-0" onClick={handleShare}>
                <Share2 className="mr-2 h-5 w-5" />
                Share
              </Button>
            </div>
            <div className="flex items-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                <span className="font-bold text-lg">{restaurant.rating}</span>
                <span className="text-sm">({restaurant.reviews} reviews)</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{restaurant.cuisine}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span className="font-medium">{restaurant.deliveryTime}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="container mx-auto py-12">
         <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold font-headline">เมนูแนะนำ</h2>
            {canManage && (
                <Button asChild>
                    <Link href={`/dashboard/restaurant/${restaurantId}/add-dish`}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        เพิ่มเมนู
                    </Link>
                </Button>
            )}
        </div>
        {menuItems && menuItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {menuItems.map(item => (
              <MenuItemCard key={item.id} item={item} restaurant={restaurant} />
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground bg-background p-8 rounded-lg">
            <p className="text-lg">ยังไม่มีเมนูในร้านอาหารนี้</p>
            <p className="text-sm">เจ้าของร้านกำลังเตรียมเมนูอร่อยๆ อยู่ หรือลองเพิ่มเมนูในหน้าจัดการร้านอาหาร</p>
          </div>
        )}
      </main>
    </div>
  );
}
