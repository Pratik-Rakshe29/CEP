import { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, LayoutDashboard, Users, Calendar, BookOpen, User, Settings, Bell, LogOut, Plus, CheckSquare } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userType, logout } = useAuth();

  const studentNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Users, label: "Clubs", path: "/clubs" },
    { icon: Calendar, label: "Events", path: "/events" },
    { icon: BookOpen, label: "Faculty", path: "/faculty" },
    { icon: User, label: "Profile", path: "/profile" },
  ];

  const facultyNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/faculty-dashboard" },
    { icon: CheckSquare, label: "Requests", path: "/faculty-dashboard" },
    { icon: User, label: "Profile", path: "/profile" },
  ];

  const navItems = userType === "faculty" ? facultyNavItems : studentNavItems;

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-display text-2xl font-bold text-gradient">CampusLink</span>
          </Link>
          <div className="flex items-center gap-2">
            {userType === "student" && (
              <Link to="/create-club">
                <Button size="sm" className="gap-2 gradient-primary shadow-glow">
                  <Plus className="h-4 w-4" />
                  Create Club
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-secondary rounded-full"></span>
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" className="gap-2" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-border bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex gap-1">
            {navItems.map((item) => (
              <Link key={item.path} to={item.path}>
                <Button
                  variant={isActive(item.path) ? "default" : "ghost"}
                  className={`gap-2 rounded-b-none ${
                    isActive(item.path) ? "gradient-primary shadow-glow" : ""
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

export default DashboardLayout;
