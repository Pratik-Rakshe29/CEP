import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Calendar as CalendarIcon, List, Clock, MapPin, Users, Loader } from "lucide-react";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Calendar } from "@/components/ui/calendar";
import { eventService, Event, clubService, Club } from "@/config/firestore";
import { useAuth } from "@/context/AuthContext";

const Events = () => {
  const { currentUser } = useAuth();
  const [viewMode, setViewMode] = useState<"calendar" | "list">("list");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [registering, setRegistering] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const eventsData = await eventService.getUpcomingEvents();
        setEvents(eventsData);
        setFilteredEvents(eventsData);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError("Failed to load events");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    let filtered = events;

    if (searchTerm) {
      filtered = filtered.filter((event) =>
        event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (viewMode === "calendar" && date) {
      filtered = filtered.filter((event) => {
        const eventDate = new Date(event.date);
        return (
          eventDate.getDate() === date.getDate() &&
          eventDate.getMonth() === date.getMonth() &&
          eventDate.getFullYear() === date.getFullYear()
        );
      });
    }

    setFilteredEvents(filtered);
  }, [searchTerm, date, events, viewMode]);

  const handleRegisterEvent = async (eventId: string) => {
    if (!currentUser) {
      alert("Please login to register for events");
      return;
    }

    try {
      setRegistering(eventId);
      await eventService.registerForEvent(eventId, currentUser.uid);
      // Refresh events
      const updatedEvents = await eventService.getUpcomingEvents();
      setEvents(updatedEvents);
      alert("Successfully registered for event!");
    } catch (err) {
      console.error("Error registering for event:", err);
      alert("Failed to register for event");
    } finally {
      setRegistering(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">Campus Events</h1>
            <p className="text-muted-foreground text-sm sm:text-base">Discover and register for upcoming events</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "calendar" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("calendar")}
            >
              <CalendarIcon className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            className="pl-10 h-12"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {error && (
          <Card className="border-red-500/50 bg-red-50 dark:bg-red-950/20">
            <CardContent className="p-6 text-center text-red-600">{error}</CardContent>
          </Card>
        )}

        {filteredEvents.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="p-6 text-center text-muted-foreground">
              No events found. Your team can create events through the admin dashboard.
            </CardContent>
          </Card>
        ) : viewMode === "calendar" ? (
          <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
            <Card className="lg:col-span-1 border-border/50">
              <CardContent className="p-4 md:p-6">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md"
                />
              </CardContent>
            </Card>
            <div className="lg:col-span-2 space-y-3 md:space-y-4">
              <h3 className="font-display text-lg md:text-xl font-bold">Events on {date?.toLocaleDateString()}</h3>
              {filteredEvents.length > 0 ? (
                filteredEvents.map((event) => (
                  <Card key={event.id} className="hover:shadow-md transition-shadow border-border/50">
                    <CardContent className="p-4 md:p-6">
                      <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                        <div className="text-4xl md:text-5xl flex-shrink-0">{event.image || "📅"}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-2">
                            <h4 className="font-display font-bold text-base md:text-lg line-clamp-1">{event.name}</h4>
                            <Badge className="flex-shrink-0">{event.category}</Badge>
                          </div>
                          <p className="text-xs md:text-sm text-primary mb-2 line-clamp-1">{event.location}</p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs md:text-sm text-muted-foreground mb-3">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                              {event.startTime}
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                              {event.attendeeCount} attending
                            </div>
                          </div>
                          <Button
                            size="sm"
                            className="w-full gradient-secondary shadow-glow"
                            disabled={registering === event.id}
                            onClick={() => handleRegisterEvent(event.id)}
                          >
                            {registering === event.id ? "Registering..." : "Register Now"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="border-border/50">
                  <CardContent className="p-6 text-center text-muted-foreground">
                    No events on this date
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3 md:space-y-4">
            {filteredEvents.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow border-border/50 group">
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
                    <div className="text-4xl md:text-6xl flex-shrink-0">{event.image || "📅"}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-2">
                        <h3 className="font-display font-bold text-base md:text-xl group-hover:text-primary transition-colors line-clamp-1">{event.name}</h3>
                        <Badge className="ml-0 sm:ml-2 flex-shrink-0">{event.category}</Badge>
                      </div>
                      <p className="text-primary font-medium text-xs md:text-sm mb-2 line-clamp-1">{event.location}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 text-xs md:text-sm text-muted-foreground mb-3">
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                          {new Date(event.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                          {event.startTime}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                          {event.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                          {event.attendeeCount} attending
                        </div>
                      </div>
                      <Button
                        className="w-full sm:w-auto gradient-secondary shadow-glow"
                        disabled={registering === event.id}
                        onClick={() => handleRegisterEvent(event.id)}
                      >
                        {registering === event.id ? "Registering..." : "Register Now"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Events;
