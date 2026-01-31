import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, ShoppingCart, Utensils, MoreHorizontal, Users } from "lucide-react";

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

export default function RestaurantDashboardPage() {
    const recentOrders = [
        { id: "ORD001", customer: "John Doe", total: "฿250.00", status: "Preparing" },
        { id: "ORD002", customer: "Jane Smith", total: "฿150.50", status: "Out for Delivery" },
        { id: "ORD003", customer: "Sam Wilson", total: "฿450.00", status: "Delivered" },
        { id: "ORD004", customer: "Peter Jones", total: "฿99.00", status: "New" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Restaurant Overview</h2>
                    <p className="text-muted-foreground">Welcome back, Baan Suan Thai!</p>
                </div>
                <Button variant="outline"><Utensils className="mr-2 h-4 w-4" /> Manage Menu</Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard title="Today's Revenue" value="฿12,450" icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} description="+5.2% from yesterday" />
                <StatsCard title="Today's Orders" value="58" icon={<ShoppingCart className="h-4 w-4 text-muted-foreground" />} description="12 new orders awaiting confirmation" />
                <StatsCard title="Average Rating" value="4.8 / 5" icon={<Utensils className="h-4 w-4 text-muted-foreground" />} description="Based on 120 reviews" />
                <StatsCard title="New Customers" value="12" icon={<Users className="h-4 w-4 text-muted-foreground" />} description="In the last 24 hours" />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Orders</CardTitle>
                    <CardDescription>A list of your most recent orders.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentOrders.map((order) => (
                                <TableRow key={order.id}>
                                    <TableCell className="font-medium">{order.id}</TableCell>
                                    <TableCell>{order.customer}</TableCell>
                                    <TableCell>{order.total}</TableCell>
                                    <TableCell>
                                        <Badge 
                                          variant={
                                            order.status === "New" ? "destructive" : 
                                            order.status === "Delivered" ? "default" :
                                            "secondary"
                                          }
                                        >
                                          {order.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
