'use client';

import Image from "next/image";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Soup, IceCream, Fish, Star, Utensils } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Badge } from "@/components/ui/badge";
import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { ALL_RESTAURANTS } from "@/lib/restaurant-data";


const RestaurantCard = ({ restaurant }: { restaurant: any }) => {
  const image = restaurant.imageId ? PlaceHolderImages.find(img => img.id === restaurant.imageId) : null;
  const imageUrl = restaurant.imageUrl || image?.imageUrl || `https://picsum.photos/seed/${restaurant.id}/600/400`;
  const imageAlt = restaurant.name || image?.description || "Restaurant image";
  const imageHint = image?.imageHint;
  
  return (
    <Card className="w-full overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="p-0">
        <Image
          src={imageUrl}
          alt={imageAlt}
          width={600}
          height={400}
          className="w-full h-48 object-cover"
          data-ai-hint={imageHint}
        />
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="text-lg font-bold mb-1">{restaurant.name}</CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span>{restaurant.rating}</span>
          <span>({restaurant.reviews} reviews)</span>
        </div>
        <p className="text-sm text-muted-foreground">{restaurant.cuisine}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Badge variant="secondary">{restaurant.deliveryTime}</Badge>
      </CardFooter>
    </Card>
  );
};

const RestaurantCardSkeleton = () => {
    return (
        <Card className="w-full overflow-hidden">
            <Skeleton className="w-full h-48" />
            <CardContent className="p-4">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-4 w-1/3" />
            </CardContent>
            <CardFooter className="p-4 pt-0">
                <Skeleton className="h-6 w-20" />
            </CardFooter>
        </Card>
    )
}

const CategoryIcon = ({ icon: Icon, label, isActive, onClick }: { icon: React.ElementType; label: string; isActive: boolean; onClick: () => void; }) => {
    return (
      <div onClick={onClick} className="flex flex-col items-center gap-2 text-center group cursor-pointer w-20">
        <div className={cn(
          "w-20 h-20 rounded-full flex items-center justify-center transition-colors duration-300",
          isActive ? "bg-primary" : "bg-secondary group-hover:bg-primary"
        )}>
          <Icon className={cn(
            "w-10 h-10 transition-colors duration-300",
            isActive ? "text-primary-foreground" : "text-primary group-hover:text-primary-foreground"
          )} />
        </div>
        <span className="font-medium text-sm">{label}</span>
      </div>
    );
  };

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-image');
  const firestore = useFirestore();

  const categories = [
      { icon: Soup, label: 'อาหารไทย' },
      { icon: Fish, label: 'อาหารทะเล' },
      { icon: IceCream, label: 'ของหวาน' },
      { icon: Utensils, label: 'อาหารตามสั่ง' },
  ];

  const handleCategoryClick = (category: string) => {
      setSelectedCategory(category);
  };

  const restaurantsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'restaurants');
  }, [firestore]);

  const { data: firestoreRestaurants, isLoading } = useCollection(restaurantsQuery);

  const combinedRestaurants = React.useMemo(() => {
    const staticRestaurants = ALL_RESTAURANTS.map(r => ({ ...r, id: r.id.toString() }));

    if (isLoading || !firestoreRestaurants) {
      return staticRestaurants;
    }

    const staticRestaurantIds = new Set(staticRestaurants.map(r => r.id));

    const newFirestoreRestaurants = firestoreRestaurants.filter(
      firestoreRestaurant => !staticRestaurantIds.has(firestoreRestaurant.id)
    );

    // Show newly added restaurants first, then the static examples
    return [...newFirestoreRestaurants, ...staticRestaurants];
  }, [firestoreRestaurants, isLoading]);

  const filteredRestaurants = React.useMemo(() => {
    if (!combinedRestaurants) return [];
    if (selectedCategory === 'All') {
        return combinedRestaurants.slice(0, 4);
    }
    return combinedRestaurants.filter(r => r.cuisine && r.cuisine.includes(selectedCategory));
  }, [combinedRestaurants, selectedCategory]);

  return (
    <div className="w-full">
      <section className="relative w-full h-[60vh] flex items-center justify-center text-center text-white">
        <Image
          src={heroImage?.imageUrl || "https://picsum.photos/seed/100/1200/600"}
          alt={heroImage?.description || "Thai food"}
          fill
          className="object-cover -z-10 brightness-50"
          data-ai-hint={heroImage?.imageHint}
          priority
        />
        <div className="container px-4 md:px-6">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4 font-headline animate-fade-in-up">
            อร่อยส่งตรงถึงบ้าน
          </h1>
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-neutral-200 mb-8 animate-fade-in-up animation-delay-300">
            ค้นหาร้านอาหารโปรดของคุณ สั่งง่ายๆ แล้วรอรับความอร่อยได้เลย
          </p>
          <div className="max-w-xl mx-auto flex gap-2 animate-fade-in-up animation-delay-600">
            <Input
              type="search"
              placeholder="ค้นหาร้านอาหาร หรือเมนู..."
              className="flex-1 bg-background/90 text-foreground"
            />
            <Button size="lg" className="gap-2">
              <Search className="w-5 h-5" />
              ค้นหา
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-headline inline-block">หมวดหมู่ยอดนิยม</h2>
            {selectedCategory !== 'All' && (
                <Button variant="ghost" onClick={() => setSelectedCategory('All')} className="inline-block align-baseline ml-4">
                    แสดงทั้งหมด
                </Button>
            )}
          </div>
          <div className="flex justify-center gap-8 md:gap-16 flex-wrap">
             {categories.map(category => (
                <CategoryIcon 
                    key={category.label}
                    icon={category.icon} 
                    label={category.label} 
                    isActive={selectedCategory === category.label}
                    onClick={() => handleCategoryClick(category.label)}
                />
            ))}
          </div>
        </div>
      </section>

      <section id="restaurants" className="py-16">
        <div className="container mx-auto px-4 md:px-6">
           <div className="text-center mb-12">
              <h2 className="text-3xl font-bold font-headline">
                {selectedCategory === 'All' ? 'ร้านอาหารแนะนำ' : `ร้านอาหารประเภท: ${selectedCategory}`}
              </h2>
          </div>
           {isLoading && combinedRestaurants.length === ALL_RESTAURANTS.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {Array.from({ length: 4 }).map((_, i) => <RestaurantCardSkeleton key={i} />)}
            </div>
           ) : filteredRestaurants.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {filteredRestaurants.map((restaurant) => (
                <Link href={`/restaurants/${restaurant.id}`} key={restaurant.id}>
                  <RestaurantCard restaurant={restaurant} />
                </Link>
              ))}
            </div>
           ) : (
            <div className="text-center text-muted-foreground py-8">
                <p>ไม่พบร้านอาหารในหมวดหมู่นี้</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
