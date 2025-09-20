import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/components/auth/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { MainLayout } from "@/components/layout/main-layout";
import LoginPage from "@/pages/login";
import DashboardPage from "@/pages/dashboard";
import ManufacturingOrdersPage from "@/pages/manufacturing-orders";
import WorkOrdersPage from "@/pages/work-orders";
import WorkCentersPage from "@/pages/work-centers";
import InventoryPage from "@/pages/inventory";
import BillOfMaterialsPage from "@/pages/bill-of-materials";
import ProductsPage from "@/pages/products";
import ReportsPage from "@/pages/reports";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <ProtectedRoute path="/" component={DashboardPage} />
      <ProtectedRoute path="/dashboard" component={DashboardPage} />
      <ProtectedRoute path="/manufacturing-orders" component={ManufacturingOrdersPage} />
      <ProtectedRoute path="/work-orders" component={WorkOrdersPage} />
      <ProtectedRoute path="/work-centers" component={WorkCentersPage} />
      <ProtectedRoute path="/inventory" component={InventoryPage} />
      <ProtectedRoute path="/bill-of-materials" component={BillOfMaterialsPage} />
      <ProtectedRoute path="/products" component={ProductsPage} />
      <ProtectedRoute path="/reports" component={ReportsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
