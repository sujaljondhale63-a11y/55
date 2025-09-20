import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertStockLedgerSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, TrendingUp, TrendingDown, Package, AlertTriangle } from "lucide-react";

interface StockMovement {
  id: string;
  productId: string;
  movementType: string;
  quantity: string;
  referenceType?: string;
  referenceId?: string;
  notes?: string;
  createdAt: string;
  createdBy: string;
}

interface Product {
  id: string;
  name: string;
  description?: string;
  category?: string;
  unitPrice?: string;
  stockQuantity?: number;
  minStockLevel?: number;
  createdAt: string;
}

export default function InventoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [movementFilter, setMovementFilter] = useState("all");
  const [isStockDialogOpen, setIsStockDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: stockMovements, isLoading } = useQuery<StockMovement[]>({
    queryKey: ["http://localhost:3001/api/stock-ledger"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["http://localhost:3001/api/products"],
  });

  const form = useForm({
    resolver: zodResolver(insertStockLedgerSchema),
    defaultValues: {
      productId: "",
      movementType: "in" as const,
      quantity: 1,
      referenceType: "",
      referenceId: "",
      notes: "",
    },
  });

  const createMovementMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "http://localhost:3001/api/stock-ledger", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["http://localhost:3001/api/stock-ledger"] });
      queryClient.invalidateQueries({ queryKey: ["http://localhost:3001/api/products"] });
      toast({
        title: "Success",
        description: "Stock movement recorded successfully",
      });
      setIsStockDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record stock movement",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: any) => {
    createMovementMutation.mutate({
      ...data,
      quantity: parseFloat(data.quantity),
    });
  };

  const getMovementIcon = (type: string) => {
    return type === "in" ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
    );
  };

  const getMovementColor = (type: string) => {
    return type === "in" ? "text-green-600" : "text-red-600";
  };

  const getLowStockProducts = () => {
    return products?.filter((product: any) => 
      product.stockQuantity <= product.minStockLevel
    ) || [];
  };

  const filteredMovements = stockMovements?.filter((movement: any) => {
    const matchesFilter = movementFilter === "all" || movement.movementType === movementFilter;
    return matchesFilter;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
            Stock Ledger
          </h2>
          <p className="text-muted-foreground">
            Track inventory movements and stock levels
          </p>
        </div>
        
        <Dialog open={isStockDialogOpen} onOpenChange={setIsStockDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-movement">
              <Plus className="h-4 w-4 mr-2" />
              Record Movement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Stock Movement</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="productId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-product">
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {products?.map((product: any) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="movementType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Movement Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-movement-type">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="in">Stock In</SelectItem>
                            <SelectItem value="out">Stock Out</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity</FormLabel>
                        <FormControl>
                          <Input type="number" min="0.01" step="0.01" {...field} data-testid="input-quantity" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="referenceType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference Type</FormLabel>
                      <FormControl>
                        <Input placeholder="manufacturing_order, adjustment, etc." {...field} data-testid="input-reference-type" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <textarea
                          className="w-full p-2 border border-border rounded-md"
                          rows={3}
                          placeholder="Additional notes..."
                          {...field}
                          data-testid="textarea-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsStockDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMovementMutation.isPending} data-testid="button-create">
                    {createMovementMutation.isPending ? "Recording..." : "Record Movement"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Low Stock Alert */}
      {getLowStockProducts().length > 0 && (
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <h3 className="font-medium text-amber-800">Low Stock Alert</h3>
            </div>
            <p className="text-sm text-amber-700 mt-1">
              {getLowStockProducts().length} product(s) are below minimum stock level
            </p>
          </CardContent>
        </Card>
      )}

      {/* Current Stock Levels */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Current Stock Levels</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products?.map((product: any) => (
              <div 
                key={product.id} 
                className={`p-4 border rounded-lg ${
                  product.stockQuantity <= product.minStockLevel 
                    ? 'border-amber-200 bg-amber-50' 
                    : 'border-border'
                }`}
                data-testid={`stock-card-${product.id}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Package className="h-5 w-5 text-muted-foreground" />
                    <h4 className="font-medium" data-testid={`product-name-${product.id}`}>
                      {product.name}
                    </h4>
                  </div>
                  {product.stockQuantity <= product.minStockLevel && (
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Current Stock:</span>
                    <span className="font-medium" data-testid={`current-stock-${product.id}`}>
                      {product.stockQuantity}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Min Level:</span>
                    <span>{product.minStockLevel}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Unit Price:</span>
                    <span>${product.unitPrice ? parseFloat(product.unitPrice).toFixed(2) : '0.00'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Stock Movements */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Stock Movements</CardTitle>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Input
                  placeholder="Search movements..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4"
                  data-testid="search-input"
                />
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              </div>
              <Select value={movementFilter} onValueChange={setMovementFilter}>
                <SelectTrigger className="w-32" data-testid="filter-movement">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="in">Stock In</SelectItem>
                  <SelectItem value="out">Stock Out</SelectItem>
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
                    <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Product</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Quantity</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Reference</th>
                    <th className="text-left p-4 font-medium text-muted-foreground">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovements?.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-muted-foreground" data-testid="empty-state">
                        No stock movements found
                      </td>
                    </tr>
                  ) : (
                    filteredMovements?.map((movement: any) => (
                      <tr key={movement.id} className="border-b border-border hover:bg-muted/50" data-testid={`movement-row-${movement.id}`}>
                        <td className="p-4 text-sm">
                          {new Date(movement.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <span className="font-medium">Product Name</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            {getMovementIcon(movement.movementType)}
                            <span className={`font-medium ${getMovementColor(movement.movementType)}`}>
                              {movement.movementType === 'in' ? 'Stock In' : 'Stock Out'}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 font-medium" data-testid={`quantity-${movement.id}`}>
                          {movement.quantity}
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {movement.referenceType || 'Manual'}
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {movement.notes || '-'}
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
