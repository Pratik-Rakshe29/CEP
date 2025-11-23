import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { clubService, Club, userService, User, facultyService, Faculty } from "@/config/firestore";
import FacultyPortalLayout from "@/components/layouts/FacultyPortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Search, Users, Mail, Calendar, AlertCircle, Loader } from "lucide-react";

const FacultyCommunities = () => {
  const { currentUser: authUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [facultyUser, setFacultyUser] = useState<User | null>(null);
  const [communities, setCommunities] = useState<Club[]>([]);
  const [filteredCommunities, setFilteredCommunities] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"All" | "Open" | "Closed">("All");

  useEffect(() => {
    const loadFacultyData = async () => {
      if (!authUser?.uid) {
        navigate("/auth");
        return;
      }

      try {
        // Try to get a user doc first (some faculty are stored in `users`)
        const user = await userService.getUser(authUser.uid);
        if (user) {
          if (user.role !== "faculty") {
            toast({
              title: "Access Denied",
              description: "Only faculty members can access this portal",
              variant: "destructive",
            });
            navigate("/dashboard");
            return;
          }

          setFacultyUser(user);

          // Load communities supervised by this faculty (users collection)
          const supervised = user.facultyDetails?.supervisedClubs || [];
          if (supervised.length > 0) {
            const loadedCommunities: Club[] = [];
            for (const clubId of supervised) {
              try {
                const club = await clubService.getClub(clubId);
                if (club) loadedCommunities.push(club);
              } catch (error) {
                console.error(`Error loading club ${clubId}:`, error);
              }
            }
            setCommunities(loadedCommunities);
            setFilteredCommunities(loadedCommunities);
          } else {
            setCommunities([]);
            setFilteredCommunities([]);
          }
        } else {
          // Fallback: try faculty collection (some accounts are stored in `faculty`)
          const faculty = await facultyService.getFaculty(authUser.uid);
          if (!faculty) {
            toast({
              title: "Error",
              description: "User not found",
              variant: "destructive",
            });
            navigate("/auth");
            return;
          }

          // Use faculty record
          setFacultyUser({
            id: faculty.id,
            name: faculty.name,
            email: faculty.email,
            studentId: "",
            university: "",
            joinedClubs: [],
            registeredEvents: [],
            role: "faculty",
            createdAt: faculty.createdAt,
            updatedAt: faculty.updatedAt,
          } as User);

          const managed = faculty.managedClubs || [];
          if (managed.length > 0) {
            const loadedCommunities: Club[] = [];
            for (const clubId of managed) {
              try {
                const club = await clubService.getClub(clubId);
                if (club) loadedCommunities.push(club);
              } catch (error) {
                console.error(`Error loading club ${clubId}:`, error);
              }
            }
            setCommunities(loadedCommunities);
            setFilteredCommunities(loadedCommunities);
          } else {
            setCommunities([]);
            setFilteredCommunities([]);
          }
        }
      } catch (error) {
        console.error("Error loading faculty communities:", error);
        toast({
          title: "Error",
          description: "Failed to load communities",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadFacultyData();
  }, [authUser, navigate, toast]);

  // Handle search and filter
  useEffect(() => {
    let filtered = communities;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (community) =>
          community.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          community.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== "All") {
      filtered = filtered.filter((community) => community.status === filterStatus);
    }

    setFilteredCommunities(filtered);
  }, [searchTerm, filterStatus, communities]);

  if (loading) {
    return (
      <FacultyPortalLayout>
        <div className="flex items-center justify-center py-12">
          <Loader className="h-8 w-8 animate-spin text-primary" />
        </div>
      </FacultyPortalLayout>
    );
  }

  return (
    <FacultyPortalLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">My Communities</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Manage communities you supervise
          </p>
        </div>

        {/* Search and Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative col-span-1 sm:col-span-2">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search communities by name or category..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as "All" | "Open" | "Closed")}
            className="px-3 py-2 rounded-lg border border-input bg-background text-sm"
          >
            <option value="All">All Status</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {/* Communities Grid */}
        {filteredCommunities.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="p-8 text-center">
              {communities.length === 0 ? (
                <div className="space-y-4">
                  <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto opacity-50" />
                  <p className="text-muted-foreground">
                    You don't supervise any communities yet.
                  </p>
                </div>
              ) : (
                <p className="text-muted-foreground">No communities match your search.</p>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCommunities.map((community) => (
              <Card
                key={community.id}
                className="hover:shadow-elegant transition-all hover:-translate-y-1 cursor-pointer border-border/50 group overflow-hidden"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
                        {community.name}
                      </CardTitle>
                      <CardDescription className="mt-1">{community.category}</CardDescription>
                    </div>
                    <Badge
                      variant={community.status === "Open" ? "default" : "secondary"}
                      className="flex-shrink-0"
                    >
                      {community.status}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Description */}
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {community.description}
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/50">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Members</p>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-primary" />
                        <p className="font-semibold">{community.memberCount}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Founded</p>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-primary" />
                        <p className="font-semibold text-sm">
                          {new Date(community.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Leadership */}
                  {community.leadership && (
                    <div className="space-y-2 pt-2 border-t border-border/50">
                      <p className="text-xs text-muted-foreground font-medium">Leadership</p>
                      <div className="space-y-1 text-xs">
                        <p>
                          <span className="text-muted-foreground">President: </span>
                          <span className="font-medium">{community.leadership.president || "TBD"}</span>
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Contact */}
                  {community.email && (
                    <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                      <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <a
                        href={`mailto:${community.email}`}
                        className="text-sm text-primary hover:underline break-all"
                      >
                        {community.email}
                      </a>
                    </div>
                  )}

                  {/* Tags */}
                  {community.tags && community.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-2 border-t border-border/50">
                      {community.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {community.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{community.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Action Button */}
                  <Button
                    variant="outline"
                    className="w-full mt-2"
                    onClick={() => navigate(`/club/${community.id}`)}
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Stats Summary */}
        {communities.length > 0 && (
          <div className="mt-12 pt-8 border-t border-border/50">
            <h2 className="font-display text-xl md:text-2xl font-bold mb-4">Community Statistics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="border-border/50">
                <CardContent className="p-4 md:p-6">
                  <p className="text-muted-foreground text-xs md:text-sm mb-2">Total Communities</p>
                  <p className="font-display text-2xl md:text-3xl font-bold">{communities.length}</p>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="p-4 md:p-6">
                  <p className="text-muted-foreground text-xs md:text-sm mb-2">Open Communities</p>
                  <p className="font-display text-2xl md:text-3xl font-bold text-green-600">
                    {communities.filter((c) => c.status === "Open").length}
                  </p>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="p-4 md:p-6">
                  <p className="text-muted-foreground text-xs md:text-sm mb-2">Total Members</p>
                  <p className="font-display text-2xl md:text-3xl font-bold">
                    {communities.reduce((sum, c) => sum + c.memberCount, 0)}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </FacultyPortalLayout>
  );
};

export default FacultyCommunities;
