import { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import {
  BarChart3,
  CheckSquare,
  Users,
  LogOut,
  Bell,
  Settings,
  Sparkles,
} from "lucide-react";

interface FacultyPortalLayoutProps {
  children: ReactNode;
  pendingCount?: number;
}

const FacultyPortalLayout = ({
  children,
  pendingCount = 0,
}: FacultyPortalLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const navItems = [
    {
      icon: BarChart3,
      label: "Dashboard",
      path: "/faculty-portal",
    },
    {
      icon: Users,
      label: "My Communities",
      path: "/faculty-portal/communities",
    },
    {
      icon: CheckSquare,
      label: "Community Approvals",
      path: "/faculty-portal/approvals/communities",
    },
    {
      icon: Users,
      label: "Member Reviews",
      path: "/faculty-portal/approvals/members",
    },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/faculty-portal" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-purple-800">
                Faculty Portal
              </span>
              <span className="text-xs text-muted-foreground">Campus Link</span>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {pendingCount > 9 ? "9+" : pendingCount}
                </span>
              )}
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="gap-2"
              onClick={async () => {
                try {
                  await logout();
                  navigate("/", { replace: true });
                } catch (error) {
                  console.error("Logout error:", error);
                }
              }}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {navItems.map((item) => (
              <Link key={item.path} to={item.path}>
                <Button
                  variant={isActive(item.path) ? "default" : "ghost"}
                  className={`gap-2 rounded-b-none whitespace-nowrap ${
                    isActive(item.path)
                      ? "bg-gradient-to-r from-purple-600 to-purple-700 shadow-lg shadow-purple-500/50"
                      : ""
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};

export default FacultyPortalLayout;
