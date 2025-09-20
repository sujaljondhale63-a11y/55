import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Eye, Edit, Play, Pause, CheckCircle } from "lucide-react";

interface WorkOrder {
  id: string;
  orderNumber: string;
  manufacturingOrderId: string;
  workCenterId: string;
  operatorId: string;
  operation: string;
  estimatedHours?: string;
  actualHours?: string;
  status: string;
  startDate?: string;
  completedDate?: string;
  notes?: string;
  createdAt: string;
}

export default function WorkOrdersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: workOrders, isLoading } = useQuery<WorkOrder[]>({
    queryKey: ["http://localhost:3001/api/work-orders"],
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "not_started":
        return "status-badge-planned";
      case "in_progress":
        return "status-badge-progress";
      case "paused":
        return "status-badge-paused";
      case "completed":
        return "status-badge-completed";
      default:
        return "status-badge-planned";
    }
  };

  const formatStatus = (status: string) => {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "not_started":
        return <Play className="h-4 w-4" />;
      case "in_progress":
        return <Pause className="h-4 w-4" />;
      case "paused":
        return <Play className="h-4 w-4" />;
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Play className="h-4 w-4" />;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
          Work Orders
        </h2>
        <p className="text-muted-foreground">
          Manage individual work orders and track operator assignments
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Work Orders</CardTitle>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Input
                  placeholder="Search work orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4"
                  data-testid="search-input"
                />
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36" data-testid="filter-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="not_started">Not Started</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4 font-medium text-muted-foreground">WO Number</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Operation</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">MO Reference</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Work Center</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Operator</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Est. Hours</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workOrders?.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-muted-foreground" data-testid="empty-state">
                        No work orders found
                      </td>
                    </tr>
                  ) : (
                    workOrders?.map((order: any) => (
                      <tr key={order.id} className="border-b border-border hover:bg-muted/50" data-testid={`work-order-row-${order.id}`}>
                        <td className="p-4">
                          <span className="font-medium text-primary" data-testid={`wo-number-${order.id}`}>
                            {order.orderNumber}
                          </span>
                        </td>
                        <td className="p-4" data-testid={`operation-${order.id}`}>{order.operation}</td>
                        <td className="p-4">
                          <span className="text-sm text-muted-foreground">MO-2024-001</span>
                        </td>
                        <td className="p-4">
                          <span className="text-sm">Assembly Line A</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                              <span className="text-primary-foreground text-xs">JD</span>
                            </div>
                            <span className="text-sm">John Doe</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(order.status)}`}>
                            {formatStatus(order.status)}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {order.estimatedHours}h
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm" data-testid={`status-action-${order.id}`}>
                              {getStatusIcon(order.status)}
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`edit-${order.id}`}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`view-${order.id}`}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
