'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Store, DollarSign, Activity, PlusCircle, Settings } from "lucide-react";
import Link from "next/link";

const StatsCard = ({ title, value, icon, description }: { title: string, value: string, icon: React.ReactNode, description: string }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
        </CardContent>
    </Card>
);


export default function AdminDashboardPage() {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Admin Dashboard</h2>
                    <p className="text-muted-foreground">Here's an overview of the platform's activity.</p>
                </div>
                <div className="flex gap-2">
                     <Button asChild variant="outline">
                        <Link href="/dashboard/admin/add-restaurant">
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Restaurant
                        </Link>
                     </Button>
                     <Button asChild>
                        <Link href="/dashboard/admin/users">
                            <Users className="mr-2 h-4 w-4" /> Manage Users
                        </Link>
                     </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard title="Total Revenue" value="฿1,250,450" icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} description="+20.1% from last month" />
                <StatsCard title="Active Restaurants" value="238" icon={<Store className="h-4 w-4 text-muted-foreground" />} description="+12 since last month" />
                <StatsCard title="Total Users" value="12,234" icon={<Users className="h-4 w-4 text-muted-foreground" />} description="+180.1% from last month" />
                <StatsCard title="Total Orders" value="5,231" icon={<Activity className="h-4 w-4 text-muted-foreground" />} description="+19% from last month" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                  <CardHeader>
                      <CardTitle>Recent Registrations</CardTitle>
                      <CardDescription>New restaurants and users who joined recently.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Name</TableHead>
                                  <TableHead>Type</TableHead>
                                  <TableHead className="text-right">Date Joined</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              <TableRow>
                                  <TableCell>ครัวคุณย่า</TableCell>
                                  <TableCell><Badge variant="secondary">Restaurant</Badge></TableCell>
                                  <TableCell className="text-right">2024-05-20</TableCell>
                              </TableRow>
                              <TableRow>
                                  <TableCell>John Doe</TableCell>
                                  <TableCell><Badge>User</Badge></TableCell>
                                  <TableCell className="text-right">2024-05-19</TableCell>
                              </TableRow>
                              <TableRow>
                                  <TableCell>Jane Smith</TableCell>
                                  <TableCell><Badge>User</Badge></TableCell>
                                  <TableCell className="text-right">2024-05-19</TableCell>
                              </TableRow>
                              <TableRow>
                                  <TableCell>บ้านสวนอาหารไทย</TableCell>
                                  <TableCell><Badge variant="secondary">Restaurant</Badge></TableCell>
                                  <TableCell className="text-right">2024-05-18</TableCell>
                              </TableRow>
                          </TableBody>
                      </Table>
                  </CardContent>
              </Card>
               <Card>
                  <CardHeader>
                      <CardTitle>Website Customization</CardTitle>
                      <CardDescription>Customize the look and feel of your website.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <p className="text-sm text-muted-foreground">
                          Change your site's main colors, update the homepage hero image, and manage other display options from the settings page.
                      </p>
                  </CardContent>
                  <CardFooter>
                      <Button asChild>
                          <Link href="/dashboard/admin/settings">
                              <Settings className="mr-2 h-4 w-4" /> Go to Settings
                          </Link>
                      </Button>
                  </CardFooter>
              </Card>
            </div>
        </div>
    );
}
