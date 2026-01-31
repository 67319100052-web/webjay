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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const themeFormSchema = z.object({
  primary: z.string().regex(/^(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%$/, "ต้องเป็นรูปแบบ HSL: 'H S% L%'"),
  background: z.string().regex(/^(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%$/, "ต้องเป็นรูปแบบ HSL: 'H S% L%'"),
  accent: z.string().regex(/^(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%$/, "ต้องเป็นรูปแบบ HSL: 'H S% L%'"),
});

const imageFormSchema = z.object({
  heroImageUrl: z.string().url("ต้องเป็น URL ที่ถูกต้อง"),
});

// Helper function to convert HSL string to HEX
const hslStringToHex = (hslStr: string): string => {
  if (!hslStr || !/(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%/.test(hslStr)) return '#000000';
  const [h, s, l] = (hslStr.match(/\d+/g) || []).map(Number);
  const l_norm = l / 100;
  const a = (s * Math.min(l_norm, 1 - l_norm)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l_norm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

// Helper function to convert HEX string to HSL string
const hexToHslString = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '0 0% 0%';
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  h = Math.round(h * 360);
  s = Math.round(s * 100);
  l = Math.round(l * 100);
  return `${h} ${s}% ${l}%`;
};


export default function AdminSettingsPage() {
  const { toast } = useToast();

  const themeForm = useForm<z.infer<typeof themeFormSchema>>({
    resolver: zodResolver(themeFormSchema),
    defaultValues: {
      primary: "200 67% 84%",
      background: "0 0% 96%",
      accent: "120 73% 75%",
    },
  });

  const imageForm = useForm<z.infer<typeof imageFormSchema>>({
    resolver: zodResolver(imageFormSchema),
    defaultValues: {
      heroImageUrl: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwzfHx0aGFpJTIwZm9vZHxlbnwwfHx8fDE3Njk2ODM1Mzd8MA&ixlib=rb-4.1.0&q=80&w=1080",
    },
  });


  const onThemeSubmit = (values: z.infer<typeof themeFormSchema>) => {
    console.log("Theme values submitted:", values);
    document.documentElement.style.setProperty('--primary', values.primary);
    document.documentElement.style.setProperty('--background', values.background);
    document.documentElement.style.setProperty('--accent', values.accent);

    toast({
      title: "บันทึกการตั้งค่าธีมแล้ว",
      description: "ธีมสีใหม่ของคุณถูกนำไปใช้สำหรับแสดงตัวอย่างแล้ว",
    });
  };

  const onImageSubmit = (values: z.infer<typeof imageFormSchema>) => {
    console.log("Image URL submitted:", values);
    toast({
      title: "บันทึกการตั้งค่ารูปภาพแล้ว (จำลอง)",
      description: "ในแอปจริง รูปภาพหน้าแรกจะถูกอัปเดต",
    });
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>ปรับแต่งธีม</CardTitle>
          <CardDescription>
            ปรับสีหลักของเว็บไซต์ สีควรอยู่ในรูปแบบ HSL (เช่น "200 67% 84%")
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...themeForm}>
            <form onSubmit={themeForm.handleSubmit(onThemeSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={themeForm.control}
                  name="primary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>สีหลัก</FormLabel>
                      <div className="flex items-center gap-2">
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <input
                          type="color"
                          value={hslStringToHex(field.value)}
                          onChange={(e) => field.onChange(hexToHslString(e.target.value))}
                          className="h-10 w-10 p-1 rounded-md border bg-transparent cursor-pointer"
                        />
                      </div>
                      <FormDescription>สีหลักสำหรับปุ่มและลิงก์</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={themeForm.control}
                  name="background"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>สีพื้นหลัง</FormLabel>
                       <div className="flex items-center gap-2">
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <input
                          type="color"
                          value={hslStringToHex(field.value)}
                          onChange={(e) => field.onChange(hexToHslString(e.target.value))}
                          className="h-10 w-10 p-1 rounded-md border bg-transparent cursor-pointer"
                        />
                      </div>
                      <FormDescription>สีพื้นหลังหลักของหน้า</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={themeForm.control}
                  name="accent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>สีไฮไลท์</FormLabel>
                       <div className="flex items-center gap-2">
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <input
                          type="color"
                          value={hslStringToHex(field.value)}
                          onChange={(e) => field.onChange(hexToHslString(e.target.value))}
                          className="h-10 w-10 p-1 rounded-md border bg-transparent cursor-pointer"
                        />
                      </div>
                      <FormDescription>ใช้สำหรับไฮไลท์และองค์ประกอบรอง</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit">บันทึกธีม</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>จัดการรูปภาพ</CardTitle>
          <CardDescription>
            อัปเดตรูปภาพหลักบนเว็บไซต์
          </CardDescription>
        </CardHeader>
        <CardContent>
           <Form {...imageForm}>
            <form onSubmit={imageForm.handleSubmit(onImageSubmit)} className="space-y-6">
                <FormField
                  control={imageForm.control}
                  name="heroImageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL รูปภาพหน้าแรก</FormLabel>
                      <FormControl>
                        <Input placeholder="https://images.unsplash.com/..." {...field} />
                      </FormControl>
                      <FormDescription>รูปภาพนี้จะปรากฏที่ด้านบนของหน้าแรก</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              <div className="flex justify-end">
                <Button type="submit">บันทึกการตั้งค่ารูปภาพ</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

    </div>
  );
}
