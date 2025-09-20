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
import { insertBillOfMaterialsSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, GitBranch, Package, Trash2, Eye } from "lucide-react";

interface BillOfMaterial {
  id: string;
  parentProductId: string;
  childProductId: string;
  quantity: string;
  unit: string;
  operation?: string;
  createdAt: string;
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

export default function BillOfMaterialsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [productFilter, setProductFilter] = useState("all");
  const [isBomDialogOpen, setIsBomDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: billOfMaterials, isLoading } = useQuery<BillOfMaterial[]>({
    queryKey: ["http://localhost:3001/api/bill-of-materials"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["http://localhost:3001/api/products"],
  });

  const form = useForm({
    resolver: zodResolver(insertBillOfMaterialsSchema),
    defaultValues: {
      parentProductId: "",
      childProductId: "",
      quantity: 1,
      unit: "",
      operation: "",
    },
  });

  const createBomMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "http://localhost:3001/api/bill-of-materials", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["http://localhost:3001/api/bill-of-materials"] });
      toast({
        title: "Success",
        description: "Bill of materials entry created successfully",
      });
      setIsBomDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create bill of materials entry",
        variant: "destructive",
      });
    },
  });

  const deleteBomMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `http://localhost:3001/api/bill-of-materials/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["http://localhost:3001/api/bill-of-materials"] });
      toast({
        title: "Success",
        description: "Bill of materials entry deleted successfully",
      });
    },
  });

  const onSubmit = (data: any) => {
    createBomMutation.mutate({
      ...data,
      quantity: parseFloat(data.quantity),
    });
  };

  const getProductName = (productId: string) => {
    const product = products?.find((p: any) => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  const groupedBom = billOfMaterials?.reduce((acc: any, item: any) => {
    const parentId = item.parentProductId;
    if (!acc[parentId]) {
      acc[parentId] = [];
    }
    acc[parentId].push(item);
    return acc;
  }, {});

  const filteredProducts = productFilter === "all" 
    ? Object.keys(groupedBom || {})
    : [productFilter];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
            Bill of Materials
          </h2>
          <p className="text-muted-foreground">
            Define components and operations needed for each product
          </p>
        </div>
        
        <Dialog open={isBomDialogOpen} onOpenChange={setIsBomDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-bom">
              <Plus className="h-4 w-4 mr-2" />
              Add Component
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Bill of Materials Component</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="parentProductId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parent Product</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-parent-product">
                            <SelectValue placeholder="Select parent product" />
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

                <FormField
                  control={form.control}
                  name="childProductId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Component Product</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-child-product">
                            <SelectValue placeholder="Select component product" />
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
                  
                  <FormField
                    control={form.control}
                    name="unit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit</FormLabel>
                        <FormControl>
                          <Input placeholder="pcs, kg, m, etc." {...field} data-testid="input-unit" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="operation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Operation</FormLabel>
                      <FormControl>
                        <Input placeholder="Assembly, Welding, Painting, etc." {...field} data-testid="input-operation" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsBomDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createBomMutation.isPending} data-testid="button-create">
                    {createBomMutation.isPending ? "Adding..." : "Add Component"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Bill of Materials</CardTitle>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4"
                  data-testid="search-input"
                />
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              </div>
              <Select value={productFilter} onValueChange={setProductFilter}>
                <SelectTrigger className="w-48" data-testid="filter-product">
                  <SelectValue placeholder="All Products" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  {products?.map((product: any) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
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
            <div className="space-y-6">
              {filteredProducts?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground" data-testid="empty-state">
                  No bill of materials found
                </div>
              ) : (
                filteredProducts?.map((parentId: string) => (
                  <div key={parentId} className="border border-border rounded-lg p-4" data-testid={`bom-section-${parentId}`}>
                    <div className="flex items-center space-x-3 mb-4">
                      <GitBranch className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-semibold text-foreground" data-testid={`parent-product-${parentId}`}>
                        {getProductName(parentId)}
                      </h3>
                    </div>
                    
                    <div className="space-y-2">
                      {groupedBom[parentId]?.map((item: any) => (
                        <div 
                          key={item.id} 
                          className="flex items-center justify-between p-3 bg-muted rounded-md"
                          data-testid={`bom-item-${item.id}`}
                        >
                          <div className="flex items-center space-x-3">
                            <Package className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium" data-testid={`component-name-${item.id}`}>
                                {getProductName(item.childProductId)}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {item.quantity} {item.unit}
                                {item.operation && ` • ${item.operation}`}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm" data-testid={`view-${item.id}`}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => deleteBomMutation.mutate(item.id)}
                              data-testid={`delete-${item.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
