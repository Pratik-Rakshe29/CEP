import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Users, Calendar, Mail, Globe, Instagram, Twitter, ArrowLeft, Loader, Plus } from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { clubService, eventService, Club, Event } from "@/config/firestore";
import { useAuth } from "@/context/AuthContext";

const ClubProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [clubData, setClubData] = useState<Club | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  // Check if current user is the club president/leader
  const isClubLeader = currentUser && clubData && (
    clubData.leadership?.president === currentUser.uid ||
    clubData.members?.includes(currentUser.uid)
  );

  useEffect(() => {
    const fetchClubData = async () => {
      try {
        setLoading(true);
        console.log("Fetching club with ID:", id);
        if (!id) {
          setError("No club ID provided");
          return;
        }
        
        const club = await clubService.getClub(id);
        console.log("Club fetched:", club);
        if (!club) {
          setError("Club not found in database");
          return;
        }
        
        setClubData(club);
        
        // Fetch club events
        const clubEvents = await eventService.getEventsByClub(id);
        console.log("Events fetched:", clubEvents);
        setEvents(clubEvents);
      } catch (err) {
        console.error("Error fetching club data:", err);
        const errorMsg = err instanceof Error ? err.message : String(err);
        setError(`Failed to load club details: ${errorMsg}`);
      } finally {
        setLoading(false);
      }
    };

    fetchClubData();
  }, [id]);

  const handleJoinClub = async () => {
    if (!currentUser || !clubData) {
      alert("Please login first");
      return;
    }

    try {
      setJoining(true);
      await clubService.joinClub(clubData.id, currentUser.uid);
      // Refresh club data
      const updatedClub = await clubService.getClub(clubData.id);
      setClubData(updatedClub);
      alert("Successfully joined the club!");
    } catch (err) {
      console.error("Error joining club:", err);
      alert("Failed to join club");
    } finally {
      setJoining(false);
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

  if (error || !clubData) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Link to="/clubs">
            <Button variant="ghost" className="gap-2 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Clubs
            </Button>
          </Link>
          <Card className="border-red-500/50 bg-red-50 dark:bg-red-950/20">
            <CardContent className="p-6 text-center text-red-600">
              {error || "Club not found"}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link to="/clubs">
          <Button variant="ghost" className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Clubs
          </Button>
        </Link>

        {/* Header */}
        <div className="relative h-40 md:h-48 rounded-2xl overflow-hidden gradient-hero mb-4 md:mb-8">
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"></div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-start -mt-28 md:-mt-32 relative z-10">
          <div className="bg-card border-4 border-background rounded-2xl p-6 md:p-8 shadow-elegant flex-shrink-0">
            <div className="text-6xl md:text-8xl">{clubData.image || "🏢"}</div>
          </div>
          <div className="flex-1 mt-12 md:mt-16">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex-1">
                <h1 className="font-display text-2xl md:text-4xl font-bold mb-2">{clubData.name}</h1>
                <div className="flex flex-wrap items-center gap-2 md:gap-3">
                  <Badge variant="outline" className="text-xs md:text-sm">{clubData.category}</Badge>
                  <Badge variant={clubData.status === "Open" ? "default" : "secondary"} className="text-xs md:text-sm">{clubData.status}</Badge>
                  <span className="text-muted-foreground text-xs md:text-sm flex items-center gap-1">
                    <Users className="h-3 w-3 md:h-4 md:w-4" />
                    {clubData.memberCount} members
                  </span>
                </div>
              </div>
              <Button
                size="lg"
                className="gradient-primary shadow-glow w-full sm:w-auto"
                disabled={joining}
                onClick={handleJoinClub}
              >
                {joining ? "Joining..." : clubData.status === "Open" ? "Join Club" : "Join Waitlist"}
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="mt-8">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            <Card className="border-border/50">
              <CardContent className="p-4 md:p-6">
                <h3 className="font-display text-lg md:text-xl font-bold mb-4">About</h3>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm md:text-base">
                  {clubData.description || "No description available"}
                </p>
                {clubData.mission && (
                  <>
                    <h3 className="font-display text-lg md:text-xl font-bold mb-4 mt-6">Mission</h3>
                    <p className="text-muted-foreground leading-relaxed text-sm md:text-base">{clubData.mission}</p>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events" className="space-y-3 md:space-y-4 mt-6">
            {isClubLeader && (
              <Button
                onClick={() => navigate(`/events/create?clubId=${clubData?.id}`)}
                className="gap-2 gradient-primary shadow-glow"
              >
                <Plus className="h-4 w-4" />
                Create Event
              </Button>
            )}
            {events.length > 0 ? (
              events.map((event) => (
                <Card key={event.id} className="border-border/50 hover:shadow-md transition-shadow">
                  <CardContent className="p-4 md:p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 md:gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-display font-bold text-base md:text-lg mb-2 line-clamp-1">{event.name}</h4>
                        <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 md:h-4 md:w-4" />
                            {new Date(event.date).toLocaleDateString()}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 md:h-4 md:w-4" />
                            {event.attendeeCount} attendees
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className="flex-shrink-0 text-xs md:text-sm">{event.category}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="border-border/50">
                <CardContent className="p-6 text-center text-muted-foreground">
                  No events scheduled yet
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="contact" className="space-y-6 mt-6">
            <Card className="border-border/50">
              <CardContent className="p-4 md:p-6 space-y-3 md:space-y-4">
                <div className="flex items-center gap-3 text-muted-foreground text-sm md:text-base">
                  <Mail className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="break-all">{clubData.email}</span>
                </div>
                {clubData.website && (
                  <div className="flex items-center gap-3 text-muted-foreground text-sm md:text-base">
                    <Globe className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="break-all">{clubData.website}</span>
                  </div>
                )}
                {clubData.socialLinks?.instagram && (
                  <div className="flex items-center gap-3 text-muted-foreground text-sm md:text-base">
                    <Instagram className="h-5 w-5 text-primary flex-shrink-0" />
                    <span>{clubData.socialLinks.instagram}</span>
                  </div>
                )}
                {clubData.socialLinks?.twitter && (
                  <div className="flex items-center gap-3 text-muted-foreground text-sm md:text-base">
                    <Twitter className="h-5 w-5 text-primary flex-shrink-0" />
                    <span>{clubData.socialLinks.twitter}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default ClubProfile;
