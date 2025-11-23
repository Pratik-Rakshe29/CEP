import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, TrendingUp, Users, Calendar, Target } from "lucide-react";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const Analytics = () => {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl font-bold mb-2">Analytics Dashboard</h1>
            <p className="text-muted-foreground">Deep insights into club performance and growth</p>
          </div>
          <div className="flex items-center gap-3">
            <Select defaultValue="semester">
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select time range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="semester">This Semester</SelectItem>
                <SelectItem value="year">Last Year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Members</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display">145</div>
              <div className="flex items-center gap-1 text-xs text-success mt-1">
                <TrendingUp className="h-3 w-3" />
                +12% growth
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Avg Attendance</CardTitle>
              <Calendar className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display">87%</div>
              <div className="flex items-center gap-1 text-xs text-success mt-1">
                <TrendingUp className="h-3 w-3" />
                +5% this month
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Conversion Rate</CardTitle>
              <Target className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display">68%</div>
              <div className="flex items-center gap-1 text-xs text-success mt-1">
                <TrendingUp className="h-3 w-3" />
                +8% improvement
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Events Hosted</CardTitle>
              <Calendar className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display">24</div>
              <div className="text-xs text-muted-foreground mt-1">This semester</div>
            </CardContent>
          </Card>
        </div>

        {/* Membership Trend */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Membership Growth Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 flex items-end justify-around gap-1">
              {[45, 52, 58, 67, 75, 82, 89, 95, 102, 115, 128, 145].map((value, index) => (
                <div className="flex-1 flex flex-col items-center gap-2">
                  <div
                    key={index}
                    className="w-full gradient-primary rounded-t-lg transition-all hover:opacity-80 cursor-pointer relative group"
                    style={{ height: `${(value / 145) * 100}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-card border border-border rounded px-2 py-1 text-xs font-medium whitespace-nowrap shadow-lg">
                      {value} members
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][index]}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Event Participation */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="font-display">Event Participation Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { type: "Workshops", value: 35, color: "bg-primary" },
                  { type: "Social Events", value: 28, color: "bg-secondary" },
                  { type: "Hackathons", value: 22, color: "bg-accent" },
                  { type: "Meetups", value: 15, color: "bg-success" },
                ].map((item) => (
                  <div key={item.type} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{item.type}</span>
                      <span className="text-muted-foreground">{item.value}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div
                        className={`${item.color} h-3 rounded-full transition-all`}
                        style={{ width: `${item.value}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recruitment Funnel */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="font-display">Recruitment Funnel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { stage: "Applications", count: 250, percentage: 100 },
                  { stage: "Shortlisted", count: 120, percentage: 48 },
                  { stage: "Interviewed", count: 80, percentage: 32 },
                  { stage: "Accepted", count: 45, percentage: 18 },
                ].map((stage, index) => (
                  <div key={stage.stage} className="relative">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{stage.stage}</span>
                      <span className="text-sm text-muted-foreground">{stage.count} ({stage.percentage}%)</span>
                    </div>
                    <div
                      className="gradient-primary rounded-lg h-12 flex items-center justify-center text-sm font-medium text-primary-foreground transition-all hover:shadow-glow"
                      style={{ width: `${stage.percentage}%` }}
                    >
                      {stage.percentage}%
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
