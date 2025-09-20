import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Bell, ChevronDown, Factory } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const navItems = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/manufacturing-orders", label: "Manufacturing Orders" },
    { href: "/work-orders", label: "Work Orders" },
    { href: "/inventory", label: "Inventory" },
    { href: "/reports", label: "Reports" },
  ];

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header className="bg-card border-b border-border">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Factory className="h-8 w-8 text-primary" data-testid="logo-icon" />
            <h1 className="text-xl font-bold text-card-foreground" data-testid="app-title">
              ManufacturingOS
            </h1>
          </div>
          <nav className="hidden md:flex space-x-6">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <a
                  className={`${
                    location === item.href
                      ? "text-primary font-medium border-b-2 border-primary pb-1"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`nav-${item.href.substring(1)}`}
                >
                  {item.label}
                </a>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          <div className="relative">
            <Bell 
              className="h-5 w-5 text-muted-foreground cursor-pointer hover:text-foreground" 
              data-testid="notifications-bell"
            />
            <span className="absolute -top-1 -right-1 bg-destructive text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
              3
            </span>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2" data-testid="user-menu-trigger">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-primary-foreground text-sm font-medium">
                    {user ? getUserInitials(user.name) : "?"}
                  </span>
                </div>
                <span className="text-sm font-medium" data-testid="user-name">
                  {user?.name} ({user?.role.replace('_', ' ')})
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={logout} data-testid="logout-button">
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
