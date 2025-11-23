import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, TrendingUp, Calendar, PlusCircle, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const AdminDashboard = () => {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl font-bold mb-2">Club Admin Dashboard</h1>
            <p className="text-muted-foreground text-lg">Manage your club activities and members</p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-border/50 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Members</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display">145</div>
              <p className="text-xs text-success mt-1">+12% from last month</p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Conversion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display">68%</div>
              <p className="text-xs text-success mt-1">+5% from last month</p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Event Attendance</CardTitle>
              <Calendar className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display">89%</div>
              <p className="text-xs text-success mt-1">Projected for next event</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <Button size="lg" className="gradient-primary shadow-glow gap-2 h-16">
                <PlusCircle className="h-5 w-5" />
                Create New Event
              </Button>
              <Link to="/admin/applications" className="block">
                <Button size="lg" variant="outline" className="w-full gap-2 h-16">
                  <FileText className="h-5 w-5" />
                  Review Applications
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="gap-2 h-16">
                <Users className="h-5 w-5" />
                Update Club Profile
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Engagement Graph */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Club Engagement (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-around gap-2">
              {[45, 67, 89, 92, 78, 95, 102, 98, 115, 123, 118, 145].map((value, index) => (
                <div
                  key={index}
                  className="flex-1 gradient-primary rounded-t-lg transition-all hover:opacity-80 cursor-pointer relative group"
                  style={{ height: `${(value / 145) * 100}%` }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-card border border-border rounded px-2 py-1 text-xs font-medium whitespace-nowrap">
                    {value} members
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-4 text-xs text-muted-foreground">
              <span>30 days ago</span>
              <span>Today</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
