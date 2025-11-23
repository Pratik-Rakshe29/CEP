import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Loader, Mail, Phone, MapPin } from "lucide-react";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { facultyService, type Faculty } from "@/config/firestore";

// Sample faculty data - in production this would come from Firestore
const SAMPLE_FACULTY: Faculty[] = [
  {
    id: "1",
    name: "Prof. Rajesh Kumar",
    email: "rajesh.kumar@pcu.edu.in",
    department: "Computer Science",
    designation: "Professor & Head",
    phone: "+91-9876543210",
    office: "CS Building, Room 301",
    bio: "Specializes in artificial intelligence and machine learning with 15+ years of experience",
    avatar: "👨‍🏫",
    specializations: ["AI", "Machine Learning", "Data Science"],
    managedClubs: ["Tech Club", "AI Society"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    name: "Dr. Priya Sharma",
    email: "priya.sharma@pcu.edu.in",
    department: "Computer Science",
    designation: "Associate Professor",
    phone: "+91-9876543211",
    office: "CS Building, Room 302",
    bio: "Expert in cloud computing and distributed systems",
    avatar: "👩‍💼",
    specializations: ["Cloud Computing", "Distributed Systems", "DevOps"],
    managedClubs: ["Cloud Innovation Club"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    name: "Prof. Amit Verma",
    email: "amit.verma@pcu.edu.in",
    department: "Electronics",
    designation: "Professor",
    phone: "+91-9876543212",
    office: "ECE Building, Room 201",
    bio: "Leads research in IoT and embedded systems",
    avatar: "👨‍🔬",
    specializations: ["IoT", "Embedded Systems", "Electronics"],
    managedClubs: ["Electronics Club"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "4",
    name: "Dr. Anjali Patel",
    email: "anjali.patel@pcu.edu.in",
    department: "Mechanical Engineering",
    designation: "Associate Professor",
    phone: "+91-9876543213",
    office: "ME Building, Room 401",
    bio: "Specializes in robotics and automation engineering",
    avatar: "👩‍🔧",
    specializations: ["Robotics", "Automation", "CAD/CAM"],
    managedClubs: ["Robotics Club"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "5",
    name: "Prof. Vikram Singh",
    email: "vikram.singh@pcu.edu.in",
    department: "Civil Engineering",
    designation: "Professor",
    phone: "+91-9876543214",
    office: "CE Building, Room 301",
    bio: "Expert in structural engineering and sustainable construction",
    avatar: "👷",
    specializations: ["Structural Engineering", "Sustainability", "Construction"],
    managedClubs: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "6",
    name: "Dr. Neha Gupta",
    email: "neha.gupta@pcu.edu.in",
    department: "Electrical Engineering",
    designation: "Assistant Professor",
    phone: "+91-9876543215",
    office: "EE Building, Room 205",
    bio: "Focuses on renewable energy and power systems",
    avatar: "👩‍⚡",
    specializations: ["Renewable Energy", "Power Systems", "Control Systems"],
    managedClubs: ["Energy Club"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "7",
    name: "Prof. Sanjay Mishra",
    email: "sanjay.mishra@pcu.edu.in",
    department: "Management",
    designation: "Professor & Dean",
    phone: "+91-9876543216",
    office: "Admin Building, Room 501",
    bio: "Experienced in business management and entrepreneurship",
    avatar: "👔",
    specializations: ["Business Management", "Entrepreneurship", "Strategy"],
    managedClubs: ["Entrepreneurship Club"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "8",
    name: "Dr. Kavita Desai",
    email: "kavita.desai@pcu.edu.in",
    department: "Commerce",
    designation: "Associate Professor",
    phone: "+91-9876543217",
    office: "Commerce Building, Room 302",
    bio: "Expert in financial management and accounting",
    avatar: "📊",
    specializations: ["Finance", "Accounting", "Economics"],
    managedClubs: ["Finance Club"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const Faculty = () => {
  const [faculty, setFaculty] = useState<Faculty[]>(SAMPLE_FACULTY);
  const [filteredFaculty, setFilteredFaculty] = useState<Faculty[]>(SAMPLE_FACULTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState<string>("");

  const departments = [
    "Computer Science",
    "Electronics",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical Engineering",
    "Management",
    "Commerce",
  ];

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        setLoading(true);
        setError("");
        const facultyData = await facultyService.getAllFaculty();
        if (facultyData && facultyData.length > 0) {
          setFaculty(facultyData);
          setFilteredFaculty(facultyData);
        } else {
          // No faculty data in Firebase, use sample data
          setFaculty(SAMPLE_FACULTY);
          setFilteredFaculty(SAMPLE_FACULTY);
        }
      } catch (err) {
        console.error("Error fetching faculty from Firebase:", err);
        // Fall back to sample data on error
        setFaculty(SAMPLE_FACULTY);
        setFilteredFaculty(SAMPLE_FACULTY);
        setError("Using sample faculty data (Firebase unavailable)");
      } finally {
        setLoading(false);
      }
    };

    fetchFaculty();
  }, []);

  useEffect(() => {
    let filtered = faculty;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter((f) =>
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.designation.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by department
    if (selectedDept) {
      filtered = filtered.filter((f) => f.department === selectedDept);
    }

    setFilteredFaculty(filtered);
  }, [searchTerm, selectedDept, faculty]);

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
            <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">Faculty Directory</h1>
            <p className="text-muted-foreground text-sm sm:text-base">Connect with our academic staff and mentors</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <div className="relative col-span-1 sm:col-span-2">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or designation..."
              className="pl-10 h-12"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="h-12 px-3 rounded-lg border border-input bg-background text-sm"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            onClick={() => {
              setSearchTerm("");
              setSelectedDept("");
            }}
            className="h-12"
          >
            Clear Filters
          </Button>
        </div>

        {error && (
          <Card className="border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
            <CardContent className="p-6 text-center text-amber-600">{error}</CardContent>
          </Card>
        )}

        {filteredFaculty.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="p-6 text-center text-muted-foreground">
              {faculty.length === 0 ? "No faculty members found. They will be added soon." : "No faculty members match your search."}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredFaculty.map((member) => (
              <Card key={member.id} className="hover:shadow-elegant transition-all hover:-translate-y-1 cursor-pointer border-border/50 group overflow-hidden">
                <CardContent className="p-0">
                  {/* Header with avatar area */}
                  <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 text-center border-b border-border/50">
                    <div className="text-5xl mb-3">{member.avatar || "👨‍🏫"}</div>
                    <h3 className="font-display font-bold text-lg mb-1 group-hover:text-primary transition-colors">{member.name}</h3>
                    <p className="text-sm text-primary font-medium">{member.designation}</p>
                  </div>

                  {/* Content */}
                  <div className="p-4 md:p-6 space-y-4">
                    {/* Department */}
                    <div>
                      <p className="text-xs md:text-sm text-muted-foreground mb-1">Department</p>
                      <Badge variant="outline" className="text-xs md:text-sm">{member.department}</Badge>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground min-w-0">
                        <Mail className="h-4 w-4 flex-shrink-0" />
                        <a href={`mailto:${member.email}`} className="text-primary hover:underline break-all">
                          {member.email}
                        </a>
                      </div>
                      {member.phone && (
                        <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground">
                          <Phone className="h-4 w-4 flex-shrink-0" />
                          <a href={`tel:${member.phone}`} className="text-primary hover:underline">
                            {member.phone}
                          </a>
                        </div>
                      )}
                      {member.office && (
                        <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4 flex-shrink-0" />
                          <span>{member.office}</span>
                        </div>
                      )}
                    </div>

                    {/* Bio */}
                    {member.bio && (
                      <div>
                        <p className="text-xs md:text-sm text-muted-foreground line-clamp-2">
                          {member.bio}
                        </p>
                      </div>
                    )}

                    {/* Specializations */}
                    {member.specializations && member.specializations.length > 0 && (
                      <div>
                        <p className="text-xs md:text-sm text-muted-foreground mb-2">Specializations</p>
                        <div className="flex flex-wrap gap-1">
                          {member.specializations.slice(0, 3).map((spec) => (
                            <Badge key={spec} variant="secondary" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                          {member.specializations.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{member.specializations.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Managed Clubs */}
                    {member.managedClubs && member.managedClubs.length > 0 && (
                      <div className="pt-2 border-t border-border/50">
                        <p className="text-xs md:text-sm text-muted-foreground mb-2">
                          Mentoring {member.managedClubs.length} club{member.managedClubs.length > 1 ? "s" : ""}
                        </p>
                      </div>
                    )}

                    {/* CTA Button */}
                    <Button className="w-full text-xs md:text-sm mt-2" variant="outline">
                      Get in Touch
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Stats Section */}
        {faculty.length > 0 && (
          <div className="mt-12 pt-8 border-t border-border/50">
            <h2 className="font-display text-xl md:text-2xl font-bold mb-4">Faculty Statistics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="border-border/50">
                <CardContent className="p-4 md:p-6">
                  <p className="text-muted-foreground text-xs md:text-sm mb-2">Total Faculty</p>
                  <p className="font-display text-2xl md:text-3xl font-bold">{faculty.length}</p>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="p-4 md:p-6">
                  <p className="text-muted-foreground text-xs md:text-sm mb-2">Departments</p>
                  <p className="font-display text-2xl md:text-3xl font-bold">
                    {new Set(faculty.map((f) => f.department)).size}
                  </p>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="p-4 md:p-6">
                  <p className="text-muted-foreground text-xs md:text-sm mb-2">Club Mentors</p>
                  <p className="font-display text-2xl md:text-3xl font-bold">
                    {faculty.filter((f) => f.managedClubs?.length > 0).length}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Faculty;
