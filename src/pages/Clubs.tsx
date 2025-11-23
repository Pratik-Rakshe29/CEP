import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, LayoutGrid, List, Filter, Loader } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { clubService, Club } from "@/config/firestore";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";

const Clubs = () => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [clubs, setClubs] = useState<Club[]>([]);
  const [filteredClubs, setFilteredClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const categories = ["Academic", "Sports", "Arts", "Technology", "Service"];

  useEffect(() => {
    const fetchClubs = async () => {
      try {
        setLoading(true);
        console.log("Loading all clubs...");
        const clubsData = await clubService.getAllClubs();
        console.log("Clubs loaded successfully:", clubsData);
        setClubs(clubsData);
        setFilteredClubs(clubsData);
        if (clubsData.length === 0) {
          console.warn("No clubs found in database");
        }
      } catch (err) {
        console.error("Error fetching clubs:", err);
        const errorMsg = err instanceof Error ? err.message : String(err);
        setError(`Failed to load clubs: ${errorMsg}`);
      } finally {
        setLoading(false);
      }
    };

    fetchClubs();
  }, []);

  useEffect(() => {
    let filtered = clubs;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter((club) =>
        club.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by categories
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((club) =>
        selectedCategories.includes(club.category)
      );
    }

    setFilteredClubs(filtered);
  }, [searchTerm, selectedCategories, clubs]);

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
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
            <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">Discover Clubs</h1>
            <p className="text-muted-foreground text-sm sm:text-base">Find organizations that match your interests</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="h-4 w-4" />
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

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <div className="lg:w-64 space-y-4">
            <Card className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Filter className="h-5 w-5 text-primary" />
                  <h3 className="font-display font-semibold">Filters</h3>
                </div>

                <Accordion type="multiple" className="w-full">
                  <AccordionItem value="category">
                    <AccordionTrigger className="text-sm font-medium">Category</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3">
                        {categories.map((category) => (
                          <div key={category} className="flex items-center gap-2">
                            <Checkbox
                              id={category}
                              checked={selectedCategories.includes(category)}
                              onCheckedChange={() => handleCategoryToggle(category)}
                            />
                            <label htmlFor={category} className="text-sm cursor-pointer">
                              {category}
                            </label>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="status">
                    <AccordionTrigger className="text-sm font-medium">Recruitment Status</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Checkbox id="open" />
                          <label htmlFor="open" className="text-sm cursor-pointer">Open</label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox id="closed" />
                          <label htmlFor="closed" className="text-sm cursor-pointer">Closed</label>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1 space-y-6">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search clubs by name..."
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

            {filteredClubs.length === 0 ? (
              <Card className="border-border/50">
                <CardContent className="p-6 text-center text-muted-foreground">
                  No clubs found. Your team can create clubs through the website.
                </CardContent>
              </Card>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
                {filteredClubs.map((club) => (
                  <Link key={club.id} to={`/club/${club.id}`}>
                    <Card className="h-full hover:shadow-elegant transition-all hover:-translate-y-1 cursor-pointer border-border/50 group">
                      <CardContent className="p-4 md:p-6">
                        <div className="text-5xl md:text-6xl mb-4">{club.image || "🏢"}</div>
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-display font-bold text-base md:text-lg group-hover:text-primary transition-colors line-clamp-1">{club.name}</h3>
                          <Badge variant={club.status === "Open" ? "default" : "secondary"} className="ml-2 flex-shrink-0">
                            {club.status}
                          </Badge>
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground mb-3">{club.category}</p>
                        <div className="flex flex-wrap gap-1 md:gap-2 mb-4">
                          {(club.tags || []).slice(0, 2).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs md:text-sm text-muted-foreground">{club.memberCount} members</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {filteredClubs.map((club) => (
                  <Link key={club.id} to={`/club/${club.id}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer border-border/50 group">
                      <CardContent className="p-4 md:p-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-6">
                          <div className="text-4xl md:text-5xl flex-shrink-0">{club.image || "🏢"}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-2">
                              <h3 className="font-display font-bold text-base md:text-lg group-hover:text-primary transition-colors line-clamp-1">{club.name}</h3>
                              <Badge variant={club.status === "Open" ? "default" : "secondary"} className="flex-shrink-0">
                                {club.status}
                              </Badge>
                            </div>
                            <p className="text-muted-foreground text-xs md:text-sm mb-2">{club.category}</p>
                            <div className="flex flex-wrap gap-1 md:gap-2 mb-3">
                              {(club.tags || []).slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                            <p className="text-xs md:text-sm text-muted-foreground">{club.memberCount} members</p>
                          </div>
                          <Button size="sm" className="flex-shrink-0 w-full sm:w-auto">View Profile</Button>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Clubs;
