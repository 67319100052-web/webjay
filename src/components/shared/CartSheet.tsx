'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartProvider";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import Link from "next/link";

export function CartSheet() {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, isCartOpen, setCartOpen } = useCart();

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>ตะกร้าสินค้า</SheetTitle>
        </SheetHeader>
        {cartItems.length > 0 ? (
          <>
            <div className="flex-1 overflow-y-auto -mx-6 px-6">
              <div className="flex flex-col gap-4 py-4">
                {cartItems.map((item) => {
                  const image = PlaceHolderImages.find(img => img.id === item.imageId);
                  return (
                    <div key={item.id.toString()} className="flex items-center gap-4">
                      <Image
                        src={image?.imageUrl || `https://picsum.photos/seed/${item.id}/80/80`}
                        alt={image?.description || item.name}
                        width={64}
                        height={64}
                        className="rounded-md object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-muted-foreground">฿{item.price.toFixed(2)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-5 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => removeFromCart(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
            <SheetFooter className="mt-auto">
                <div className="w-full space-y-4">
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                        <span>ราคารวม</span>
                        <span>฿{cartTotal.toFixed(2)}</span>
                    </div>
                    <SheetClose asChild>
                      <Button asChild className="w-full" size="lg">
                          <Link href="/checkout">ชำระเงิน</Link>
                      </Button>
                    </SheetClose>
                </div>
            </SheetFooter>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
            <ShoppingCart className="h-20 w-20 text-muted-foreground" />
            <h3 className="text-lg font-semibold">ตะกร้าของคุณว่างเปล่า</h3>
            <p className="text-sm text-muted-foreground">
              ลองเพิ่มเมนูอร่อยๆ จากร้านอาหารสิ
            </p>
             <SheetClose asChild>
                <Button variant="outline">เลือกดูเมนู</Button>
             </SheetClose>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
