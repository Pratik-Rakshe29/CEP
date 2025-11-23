import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, FileText, Calendar, ArrowRight, Clock, Loader } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { clubService, eventService, Club, Event } from "@/config/firestore";

const Dashboard = () => {
  const { userData } = useAuth();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [clubsData, eventsData] = await Promise.all([
          clubService.getAllClubs(),
          eventService.getUpcomingEvents(),
        ]);
        setClubs(clubsData.slice(0, 3));
        setEvents(eventsData.slice(0, 5));
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load clubs and events");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 md:space-y-8">
        {/* Greeting - Responsive */}
        <div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-2">Welcome back, {userData?.name || "Student"}! 👋</h1>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg">Here's what's happening with your campus activities</p>
        </div>

        {/* KPI Cards - Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
          <Card className="border-border/50 hover:shadow-md transition-shadow cursor-pointer group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Clubs Joined</CardTitle>
              <FileText className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold font-display">{userData?.joinedClubs?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Active</p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:shadow-md transition-shadow cursor-pointer group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Events Registered</CardTitle>
              <Calendar className="h-4 w-4 text-secondary group-hover:scale-110 transition-transform" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold font-display">{userData?.registeredEvents?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Upcoming</p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:shadow-md transition-shadow cursor-pointer group sm:col-span-2 lg:col-span-1">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Notifications</CardTitle>
              <Bell className="h-4 w-4 text-accent group-hover:scale-110 transition-transform" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold font-display">0</div>
              <p className="text-xs text-muted-foreground mt-1">New</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
          {/* Recommended Content - Responsive */}
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold">Recommended Clubs</h2>
              <Link to="/clubs">
                <Button variant="ghost" size="sm" className="group w-full sm:w-auto">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : error ? (
              <Card className="border-border/50 border-red-500/50">
                <CardContent className="p-6 text-center text-red-600">{error}</CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                {clubs.length > 0 ? (
                  clubs.map((club) => (
                    <Link key={club.id} to={`/club/${club.id}`}>
                      <Card className="hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer border-border/50 group h-full">
                        <CardContent className="p-4 md:p-6">
                          <div className="text-4xl md:text-5xl mb-3">{club.image || "🏢"}</div>
                          <h3 className="font-display font-bold text-base md:text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">{club.name}</h3>
                          <p className="text-xs md:text-sm text-muted-foreground mb-3 line-clamp-1">{club.category}</p>
                          <Button variant="outline" size="sm" className="w-full text-xs md:text-sm">View Profile</Button>
                        </CardContent>
                      </Card>
                    </Link>
                  ))
                ) : (
                  <Card className="border-border/50 col-span-2">
                    <CardContent className="p-6 text-center text-muted-foreground">
                      No clubs yet. Your team can create clubs by clicking "Create Club" in the Clubs page.
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Upcoming Events - Responsive */}
            <div className="space-y-3 md:space-y-4 mt-6 md:mt-8">
              <h3 className="font-display text-lg md:text-xl font-bold">Upcoming Events</h3>
              {events.length > 0 ? (
                events.slice(0, 2).map((event) => (
                  <Card key={event.id} className="hover:shadow-md transition-shadow cursor-pointer border-border/50">
                    <CardContent className="p-4 md:p-6">
                      <div className="flex gap-3 md:gap-4">
                        <div className="text-3xl md:text-4xl flex-shrink-0">{event.image || "📅"}</div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-display font-bold text-sm md:text-base mb-1 line-clamp-1">{event.name}</h4>
                          <p className="text-xs md:text-sm text-primary mb-2 line-clamp-1">{event.clubId}</p>
                          <div className="grid grid-cols-2 gap-2 text-xs md:text-sm text-muted-foreground mb-3">
                            <div className="flex items-center gap-1 line-clamp-1">
                              <Calendar className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                              {new Date(event.date).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-1 line-clamp-1">
                              <Clock className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                              {event.startTime} - {event.endTime}
                            </div>
                          </div>
                          <Button size="sm" className="w-full text-xs md:text-sm gradient-secondary shadow-glow">Register</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="border-border/50">
                  <CardContent className="p-6 text-center text-muted-foreground">
                    No upcoming events. Your team can create events through the admin dashboard.
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
