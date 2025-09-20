import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ClipboardList, 
  CheckCircle, 
  AlertTriangle, 
  Settings,
  Plus,
  ListTodo,
  Package,
  FileText,
  Search,
  Eye,
  Edit,
  Trash2,
  Package2
} from "lucide-react";
import { ProductionChart } from "@/components/charts/production-chart";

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

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["http://localhost:3001/api/dashboard/stats"],
  });

  const { data: manufacturingOrders } = useQuery<ManufacturingOrder[]>({
    queryKey: ["http://localhost:3001/api/manufacturing-orders"],
  });

  const kpiCards = [
    {
      title: "Active Orders",
      value: stats?.activeOrders || 0,
      change: "↑ 12% from last week",
      changeType: "positive",
      icon: ClipboardList,
      iconBg: "bg-blue-100",
      iconColor: "text-primary",
    },
    {
      title: "Completed Today", 
      value: stats?.completedToday || 0,
      change: "↑ 5% vs yesterday",
      changeType: "positive",
      icon: CheckCircle,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Delayed Orders",
      value: stats?.delayedOrders || 0,
      change: "↑ 2 from yesterday",
      changeType: "negative",
      icon: AlertTriangle,
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
    },
    {
      title: "Utilization Rate",
      value: `${stats?.utilizationRate || 0}%`,
      change: "↑ 3% from last week",
      changeType: "positive",
      icon: Settings,
      iconBg: "bg-amber-100", 
      iconColor: "text-amber-600",
    },
  ];

  const quickActions = [
    {
      title: "New Manufacturing Order",
      icon: Plus,
      bg: "bg-primary",
      textColor: "text-primary-foreground",
      hoverBg: "hover:bg-primary/90",
    },
    {
      title: "Assign Work Order",
      icon: ListTodo,
      bg: "bg-accent",
      textColor: "text-accent-foreground",
      hoverBg: "hover:bg-accent/90",
    },
    {
      title: "Update Inventory",
      icon: Package,
      bg: "bg-secondary",
      textColor: "text-secondary-foreground",
      hoverBg: "hover:bg-secondary/90",
    },
    {
      title: "Generate Report",
      icon: FileText,
      bg: "bg-muted",
      textColor: "text-muted-foreground",
      hoverBg: "hover:bg-muted/80",
    },
  ];

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "planned":
        return "status-badge-planned";
      case "in_progress":
        return "status-badge-progress";
      case "completed":
        return "status-badge-completed";
      case "cancelled":
        return "status-badge-cancelled";
      default:
        return "status-badge-planned";
    }
  };

  const formatStatus = (status: string) => {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div>
      {/* Dashboard Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground" data-testid="dashboard-title">
          Manufacturing Dashboard
        </h2>
        <p className="text-muted-foreground">
          Monitor production performance and manage manufacturing operations
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <Card key={index} data-testid={`kpi-card-${index}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm" data-testid={`kpi-title-${index}`}>
                      {kpi.title}
                    </p>
                    <p className="text-2xl font-bold text-foreground" data-testid={`kpi-value-${index}`}>
                      {kpi.value}
                    </p>
                    <p className={`text-sm ${kpi.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                      {kpi.change}
                    </p>
                  </div>
                  <div className={`w-12 h-12 ${kpi.iconBg} rounded-full flex items-center justify-center`}>
                    <Icon className={`h-6 w-6 ${kpi.iconColor}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Production Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Production Throughput</CardTitle>
                <Select defaultValue="7days">
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7days">Last 7 days</SelectItem>
                    <SelectItem value="30days">Last 30 days</SelectItem>
                    <SelectItem value="90days">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <ProductionChart />
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={index}
                    className={`w-full ${action.bg} ${action.textColor} ${action.hoverBg} transition-colors text-left flex items-center space-x-2 justify-start`}
                    data-testid={`quick-action-${index}`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{action.title}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Manufacturing Orders Table */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Manufacturing Orders</CardTitle>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Input
                  placeholder="Search orders..."
                  className="pl-10 pr-4"
                  data-testid="search-orders"
                />
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              </div>
              <Select>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="planned">Planned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Order ID</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Product</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Quantity</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Assignee</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Deadline</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {manufacturingOrders?.slice(0, 3)?.map((order: any) => (
                  <tr key={order.id} className="border-b border-border hover:bg-muted/50" data-testid={`order-row-${order.id}`}>
                    <td className="p-4">
                      <span className="font-medium text-primary" data-testid={`order-id-${order.id}`}>
                        {order.orderNumber}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-muted rounded-md flex items-center justify-center">
                          <Package2 className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <span data-testid={`order-product-${order.id}`}>Product Name</span>
                      </div>
                    </td>
                    <td className="p-4" data-testid={`order-quantity-${order.id}`}>{order.quantity} units</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(order.status)}`}>
                        {formatStatus(order.status)}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-primary-foreground text-xs">AM</span>
                        </div>
                        <span className="text-sm">Alice Miller</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {order.deadline ? new Date(order.deadline).toLocaleDateString() : 'No deadline'}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm" data-testid={`edit-order-${order.id}`}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" data-testid={`view-order-${order.id}`}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" data-testid={`delete-order-${order.id}`}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
