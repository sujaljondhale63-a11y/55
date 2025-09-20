import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  ClipboardList, 
  ListTodo, 
  Settings, 
  Package, 
  GitBranch, 
  Boxes, 
  BarChart3, 
  TrendingUp 
} from "lucide-react";

const sidebarSections = [
  {
    title: "Operations",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/manufacturing-orders", label: "Manufacturing Orders", icon: ClipboardList },
      { href: "/work-orders", label: "Work Orders", icon: ListTodo },
      { href: "/work-centers", label: "Work Centers", icon: Settings },
    ],
  },
  {
    title: "Inventory",
    items: [
      { href: "/inventory", label: "Stock Ledger", icon: Package },
      { href: "/bill-of-materials", label: "Bill of Materials", icon: GitBranch },
      { href: "/products", label: "Product Master", icon: Boxes },
    ],
  },
  {
    title: "Analytics",
    items: [
      { href: "/reports", label: "Reports", icon: BarChart3 },
      { href: "/analytics", label: "Analytics", icon: TrendingUp },
    ],
  },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-card border-r border-border min-h-screen">
      <div className="p-4">
        {sidebarSections.map((section) => (
          <div key={section.title} className="space-y-2 mb-6">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              {section.title}
            </div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              return (
                <Link key={item.href} href={item.href}>
                  <a
                    className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                    data-testid={`sidebar-${item.href.substring(1)}`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </a>
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </aside>
  );
}
