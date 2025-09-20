import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertWorkCenterSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Settings, Edit, Eye, Trash2 } from "lucide-react";

interface WorkCenter {
  id: string;
  name: string;
  location?: string;
  capacity: number;
  costPerHour?: string;
  isActive: boolean;
  createdAt: string;
}

export default function WorkCentersPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: workCenters, isLoading } = useQuery<WorkCenter[]>({
    queryKey: ["http://localhost:3001/api/work-centers"],
  });

  const form = useForm({
    resolver: zodResolver(insertWorkCenterSchema),
    defaultValues: {
      name: "",
      location: "",
      capacity: 1,
      costPerHour: "",
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "http://localhost:3001/api/work-centers", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["http://localhost:3001/api/work-centers"] });
      toast({
        title: "Success",
        description: "Work center created successfully",
      });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create work center",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `http://localhost:3001/api/work-centers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["http://localhost:3001/api/work-centers"] });
      toast({
        title: "Success",
        description: "Work center deleted successfully",
      });
    },
  });

  const onSubmit = (data: any) => {
    createMutation.mutate({
      ...data,
      capacity: parseInt(data.capacity),
      costPerHour: data.costPerHour ? parseFloat(data.costPerHour) : null,
    });
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80) return "text-green-600";
    if (utilization >= 60) return "text-amber-600";
    return "text-red-600";
  };

  const getStatusIcon = (isActive: boolean) => {
    return isActive ? (
      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
        <Settings className="h-5 w-5 text-green-600" />
      </div>
    ) : (
      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
        <Settings className="h-5 w-5 text-red-600" />
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
            Work Centers
          </h2>
          <p className="text-muted-foreground">
            Manage machines, locations, and production capacity
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-work-center">
              <Plus className="h-4 w-4 mr-2" />
              New Work Center
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Work Center</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Assembly Line A" {...field} data-testid="input-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="Building A, Floor 1" {...field} data-testid="input-location" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Capacity</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" {...field} data-testid="input-capacity" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="costPerHour"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cost per Hour ($)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" min="0" {...field} data-testid="input-cost-per-hour" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-create">
                    {createMutation.isPending ? "Creating..." : "Create Work Center"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : workCenters?.length === 0 ? (
          <div className="col-span-full text-center py-8 text-muted-foreground" data-testid="empty-state">
            No work centers found
          </div>
        ) : (
          workCenters?.map((center: any) => (
            <Card key={center.id} data-testid={`work-center-card-${center.id}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(center.isActive)}
                    <div>
                      <h3 className="font-medium text-foreground" data-testid={`center-name-${center.id}`}>
                        {center.name}
                      </h3>
                      <p className="text-sm text-muted-foreground" data-testid={`center-location-${center.id}`}>
                        {center.location || 'No location set'}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <Button variant="ghost" size="sm" data-testid={`edit-${center.id}`}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" data-testid={`view-${center.id}`}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => deleteMutation.mutate(center.id)}
                      data-testid={`delete-${center.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Capacity</span>
                    <span className="text-sm font-medium">{center.capacity} units</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Cost/Hour</span>
                    <span className="text-sm font-medium">
                      ${center.costPerHour ? parseFloat(center.costPerHour).toFixed(2) : '0.00'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Utilization</span>
                    <span className={`text-sm font-medium ${getUtilizationColor(85)}`}>
                      85%
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <span className={`text-sm font-medium ${center.isActive ? 'text-green-600' : 'text-red-600'}`}>
                      {center.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
