import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { userService, User } from "@/config/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Edit3,
  Save,
  X,
  Camera,
  Award,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  Link as LinkIcon,
  Github,
  Linkedin,
  Twitter,
  AlertCircle,
  FileText,
  Users,
  ArrowLeft,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ProfileSection {
  headline?: string;
  location?: string;
  phone?: string;
  website?: string;
  resume?: string;
  skills?: string[];
  experience?: {
    title: string;
    organization: string;
    startDate: string;
    endDate: string;
    description: string;
  }[];
  education?: {
    school: string;
    degree: string;
    field: string;
    graduationYear: string;
  }[];
  socialLinks?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
}

const Profile = () => {
  const { currentUser: authUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [user, setUser] = useState<User & ProfileSection | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    studentId: "",
    bio: "",
    headline: "",
    location: "",
    phone: "",
    website: "",
    skills: [] as string[],
  });

  const [newSkill, setNewSkill] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  // Load user data
  useEffect(() => {
    const loadUser = async () => {
      if (!authUser?.uid) return;
      try {
        const userData = await userService.getUser(authUser.uid);
        if (userData) {
          setUser(userData as User & ProfileSection);
          setFormData({
            name: userData.name,
            email: userData.email,
            studentId: userData.studentId,
            bio: userData.bio || "",
            headline: (userData as ProfileSection).headline || "",
            location: (userData as ProfileSection).location || "",
            phone: (userData as ProfileSection).phone || "",
            website: (userData as ProfileSection).website || "",
            skills: (userData as ProfileSection).skills || [],
          });
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load profile",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [authUser, toast]);

  const handleSaveProfile = async () => {
    if (!authUser?.uid) return;
    setSaving(true);

    try {
      await userService.updateUser(authUser.uid, {
        name: formData.name,
        bio: formData.bio,
        ...formData,
      });

      setUser({
        ...user,
        ...formData,
      } as User & ProfileSection);
      setEditMode(false);
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Back Button */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      {/* Header Section */}
      <div className="relative">
        <div className="h-32 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 rounded-lg overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: "url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23000\" fill-opacity=\"0.1\"%3E%3Cpath d=\"M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')"
          }}></div>
        </div>

        {/* Profile Info */}
        <div className="relative px-6 py-4 -mt-12 flex items-end justify-between">
          <div className="flex items-end gap-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary border-4 border-background flex items-center justify-center text-4xl font-bold text-white shadow-lg">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="pb-2">
              <h1 className="text-3xl font-bold">{user?.name}</h1>
              <p className="text-muted-foreground">{formData.headline || "Update your headline"}</p>
            </div>
          </div>

          {!editMode && (
            <Button
              onClick={() => setEditMode(true)}
              className="gap-2"
              variant="outline"
            >
              <Edit3 className="h-4 w-4" />
              Edit Profile
            </Button>
          )}
        </div>
      </div>

      {/* Edit Mode Alert */}
      {editMode && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You are in edit mode. Make changes below and click Save to update your profile.
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="social">Social</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {editMode ? (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Enter your name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      disabled
                      className="opacity-75"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                  </div>
                  <div>
                    <Label htmlFor="studentId">Student ID</Label>
                    <Input
                      id="studentId"
                      value={formData.studentId}
                      disabled
                      className="opacity-75"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Student ID cannot be changed</p>
                  </div>
                  <div>
                    <Label htmlFor="headline">Headline</Label>
                    <Input
                      id="headline"
                      value={formData.headline}
                      onChange={(e) =>
                        setFormData({ ...formData, headline: e.target.value })
                      }
                      placeholder="e.g., CS Student | Tech Enthusiast"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+91-9876543210"
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) =>
                        setFormData({ ...formData, location: e.target.value })
                      }
                      placeholder="City, Country"
                    />
                  </div>
                  <div>
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      type="url"
                      value={formData.website}
                      onChange={(e) =>
                        setFormData({ ...formData, website: e.target.value })
                      }
                      placeholder="https://yourwebsite.com"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{user?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{formData.phone || "Not provided"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-medium">{formData.location || "Not provided"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <LinkIcon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Website</p>
                      {formData.website ? (
                        <a
                          href={formData.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-primary hover:underline"
                        >
                          {formData.website}
                        </a>
                      ) : (
                        <p className="font-medium">Not provided</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* About Tab */}
        <TabsContent value="about" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                About
              </CardTitle>
              <CardDescription>
                Tell people more about yourself, your interests and involvement in clubs and events
              </CardDescription>
            </CardHeader>
            <CardContent>
              {editMode ? (
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData({ ...formData, bio: e.target.value })
                    }
                    placeholder="Write something about yourself, your interests, and what makes you unique..."
                    rows={6}
                  />
                  <p className="text-xs text-muted-foreground">
                    {formData.bio.length}/500 characters
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-foreground whitespace-pre-wrap">
                    {formData.bio || (
                      <span className="text-muted-foreground italic">
                        No bio yet. Click edit to add one.
                      </span>
                    )}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Clubs & Events Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Clubs Joined</p>
                  <p className="text-2xl font-bold">{user?.joinedClubs?.length || 0}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Events Registered</p>
                  <p className="text-2xl font-bold">{user?.registeredEvents?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Skills
              </CardTitle>
              <CardDescription>
                Highlight your expertise and areas of interest
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {editMode ? (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="Add a new skill (e.g., JavaScript, Leadership)"
                      onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
                    />
                    <Button onClick={handleAddSkill} variant="outline">
                      Add
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map((skill, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="pl-3 pr-1 py-1 flex items-center gap-2"
                      >
                        {skill}
                        <button
                          onClick={() => handleRemoveSkill(index)}
                          className="ml-1 hover:bg-muted rounded p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  {formData.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {formData.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground italic">
                      No skills added yet. Click edit to add some.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Tab */}
        <TabsContent value="social" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Linkedin className="h-5 w-5" />
                Social Links
              </CardTitle>
              <CardDescription>
                Connect your professional and social media profiles
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {editMode ? (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="linkedin" className="flex items-center gap-2">
                      <Linkedin className="h-4 w-4" />
                      LinkedIn
                    </Label>
                    <Input
                      id="linkedin"
                      placeholder="https://linkedin.com/in/yourprofile"
                      defaultValue={(formData as any).socialLinks?.linkedin || ""}
                    />
                  </div>
                  <div>
                    <Label htmlFor="github" className="flex items-center gap-2">
                      <Github className="h-4 w-4" />
                      GitHub
                    </Label>
                    <Input
                      id="github"
                      placeholder="https://github.com/yourprofile"
                      defaultValue={(formData as any).socialLinks?.github || ""}
                    />
                  </div>
                  <div>
                    <Label htmlFor="twitter" className="flex items-center gap-2">
                      <Twitter className="h-4 w-4" />
                      Twitter/X
                    </Label>
                    <Input
                      id="twitter"
                      placeholder="https://twitter.com/yourprofile"
                      defaultValue={(formData as any).socialLinks?.twitter || ""}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {((formData as any).socialLinks?.linkedin ||
                    (formData as any).socialLinks?.github ||
                    (formData as any).socialLinks?.twitter) ? (
                    <>
                      {(formData as any).socialLinks?.linkedin && (
                        <a
                          href={(formData as any).socialLinks.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted transition-colors"
                        >
                          <Linkedin className="h-5 w-5 text-[#0A66C2]" />
                          <div>
                            <p className="text-sm text-muted-foreground">LinkedIn</p>
                            <p className="font-medium text-primary hover:underline">View Profile</p>
                          </div>
                        </a>
                      )}
                      {(formData as any).socialLinks?.github && (
                        <a
                          href={(formData as any).socialLinks.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted transition-colors"
                        >
                          <Github className="h-5 w-5" />
                          <div>
                            <p className="text-sm text-muted-foreground">GitHub</p>
                            <p className="font-medium text-primary hover:underline">View Profile</p>
                          </div>
                        </a>
                      )}
                      {(formData as any).socialLinks?.twitter && (
                        <a
                          href={(formData as any).socialLinks.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted transition-colors"
                        >
                          <Twitter className="h-5 w-5 text-[#1DA1F2]" />
                          <div>
                            <p className="text-sm text-muted-foreground">Twitter/X</p>
                            <p className="font-medium text-primary hover:underline">View Profile</p>
                          </div>
                        </a>
                      )}
                    </>
                  ) : (
                    <p className="text-muted-foreground italic">
                      No social links added yet. Click edit to add some.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      {editMode && (
        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={() => setEditMode(false)}
            disabled={saving}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
          <Button
            onClick={handleSaveProfile}
            disabled={saving}
            className="gap-2 gradient-primary"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default Profile;
