import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { Download, FileText, TrendingUp, Clock, DollarSign, Package } from "lucide-react";

const productionData = [
  { month: "Jan", completed: 45, planned: 50 },
  { month: "Feb", completed: 52, planned: 55 },
  { month: "Mar", completed: 48, planned: 60 },
  { month: "Apr", completed: 61, planned: 65 },
  { month: "May", completed: 55, planned: 58 },
  { month: "Jun", completed: 67, planned: 70 },
];

const statusData = [
  { name: "Completed", value: 65, color: "#22c55e" },
  { name: "In Progress", value: 25, color: "#f59e0b" },
  { name: "Planned", value: 8, color: "#3b82f6" },
  { name: "Cancelled", value: 2, color: "#ef4444" },
];

const utilizationData = [
  { center: "Assembly A", utilization: 85 },
  { center: "Painting", utilization: 72 },
  { center: "Quality", utilization: 95 },
  { center: "Packaging", utilization: 68 },
];

interface DashboardStats {
  activeOrders: number;
  completedToday: number;
  delayedOrders: number;
  utilizationRate: number;
}

interface ManufacturingOrder {
  id: string;
  orderNumber: string;
  productId: string;
  quantity: number;
  status: string;
  assigneeId: string;
  deadline: string;
  startDate?: string;
  completedDate?: string;
  notes?: string;
  createdAt: string;
}

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState("30days");
  const [reportType, setReportType] = useState("overview");

  const { data: dashboardStats } = useQuery<DashboardStats>({
    queryKey: ["http://localhost:3001/api/dashboard/stats"],
  });

  const { data: manufacturingOrders } = useQuery<ManufacturingOrder[]>({
    queryKey: ["http://localhost:3001/api/manufacturing-orders"],
  });

  const exportReport = (format: string) => {
    // Implementation would generate actual reports
    console.log(`Exporting ${reportType} report as ${format}`);
  };

  const reportCards = [
    {
      title: "Total Orders",
      value: manufacturingOrders?.length || 0,
      change: "+12% from last month",
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Avg Production Time",
      value: "4.2 days",
      change: "-8% improvement",
      icon: Clock,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Cost per Unit",
      value: "$45.30",
      change: "+2.1% from last month",
      icon: DollarSign,
      color: "text-amber-600",
      bgColor: "bg-amber-100",
    },
    {
      title: "Inventory Value",
      value: "$125,450",
      change: "+5.2% from last month",
      icon: Package,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
            Reports & Analytics
          </h2>
          <p className="text-muted-foreground">
            Production insights and performance metrics
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32" data-testid="select-date-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
              <SelectItem value="year">This year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-40" data-testid="select-report-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="overview">Overview</SelectItem>
              <SelectItem value="production">Production</SelectItem>
              <SelectItem value="quality">Quality</SelectItem>
              <SelectItem value="inventory">Inventory</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            variant="outline" 
            onClick={() => exportReport('excel')}
            data-testid="export-excel"
          >
            <Download className="h-4 w-4 mr-2" />
            Excel
          </Button>
          
          <Button 
            variant="outline" 
            onClick={() => exportReport('pdf')}
            data-testid="export-pdf"
          >
            <Download className="h-4 w-4 mr-2" />
            PDF
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {reportCards.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index} data-testid={`metric-card-${index}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">{metric.title}</p>
                    <p className="text-2xl font-bold text-foreground" data-testid={`metric-value-${index}`}>
                      {metric.value}
                    </p>
                    <p className="text-sm text-green-600">{metric.change}</p>
                  </div>
                  <div className={`w-12 h-12 ${metric.bgColor} rounded-full flex items-center justify-center`}>
                    <Icon className={`h-6 w-6 ${metric.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Production Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Production Trend</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productionData}>
                  <XAxis 
                    dataKey="month" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis hide />
                  <Bar dataKey="planned" fill="hsl(var(--muted))" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="completed" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Order Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Order Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {statusData.map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-sm text-muted-foreground">
                    {item.name}: {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Work Center Utilization */}
      <Card>
        <CardHeader>
          <CardTitle>Work Center Utilization</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {utilizationData.map((center, index) => (
              <div key={index} className="flex items-center justify-between" data-testid={`utilization-${index}`}>
                <span className="font-medium">{center.center}</span>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full" 
                      style={{ width: `${center.utilization}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium w-12">{center.utilization}%</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Performance Summary */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Performance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 border border-border rounded-lg">
              <h3 className="font-semibold text-lg text-green-600">On-Time Delivery</h3>
              <p className="text-3xl font-bold text-foreground">94.2%</p>
              <p className="text-sm text-muted-foreground">+2.1% vs last month</p>
            </div>
            
            <div className="text-center p-4 border border-border rounded-lg">
              <h3 className="font-semibold text-lg text-blue-600">Quality Rate</h3>
              <p className="text-3xl font-bold text-foreground">98.7%</p>
              <p className="text-sm text-muted-foreground">+0.5% vs last month</p>
            </div>
            
            <div className="text-center p-4 border border-border rounded-lg">
              <h3 className="font-semibold text-lg text-amber-600">Efficiency</h3>
              <p className="text-3xl font-bold text-foreground">87.3%</p>
              <p className="text-sm text-muted-foreground">+1.2% vs last month</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
