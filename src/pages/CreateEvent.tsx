import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, CheckCircle, Loader, ArrowLeft } from "lucide-react";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { eventService, clubService } from "@/config/firestore";
import { Link } from "react-router-dom";

const CreateEvent = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [searchParams] = useSearchParams();
  const clubId = searchParams.get("clubId");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    image: "",
  });

  const [clubName, setClubName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const categories = ["Academic", "Sports", "Arts", "Technology", "Service", "Social", "Other"];

  useEffect(() => {
    const verifyClubAccess = async () => {
      try {
        if (!clubId || !currentUser?.uid) {
          setError("Invalid club or user");
          return;
        }

        // Get club details
        const club = await clubService.getClub(clubId);
        if (!club) {
          setError("Club not found");
          return;
        }

        // Check if user is club president
        if (club.leadership?.president !== currentUser.uid) {
          setError("Only club leaders can create events");
          return;
        }

        setClubName(club.name);
      } catch (err) {
        console.error("Error verifying club access:", err);
        setError("Failed to verify club access");
      } finally {
        setLoading(false);
      }
    };

    verifyClubAccess();
  }, [clubId, currentUser]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Validation
    if (
      !formData.name.trim() ||
      !formData.category ||
      !formData.description.trim() ||
      !formData.date ||
      !formData.startTime ||
      !formData.endTime ||
      !formData.location.trim() ||
      !clubId
    ) {
      setError("Please fill in all required fields");
      return;
    }

    if (formData.name.length < 3) {
      setError("Event name must be at least 3 characters");
      return;
    }

    if (formData.description.length < 20) {
      setError("Description must be at least 20 characters");
      return;
    }

    // Validate time
    if (formData.startTime >= formData.endTime) {
      setError("End time must be after start time");
      return;
    }

    setSubmitting(true);

    try {
      // Parse date and time
      const eventDateTime = new Date(`${formData.date}T${formData.startTime}`);

      await eventService.createEvent({
        name: formData.name,
        clubId,
        description: formData.description,
        date: eventDateTime,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
        attendees: [currentUser?.uid || ""],
        attendeeCount: 1,
        category: formData.category,
        image: formData.image || "",
        isFeatured: false,
      });

      setSuccess(true);
      setFormData({
        name: "",
        description: "",
        category: "",
        date: "",
        startTime: "",
        endTime: "",
        location: "",
        image: "",
      });

      // Redirect after 2 seconds
      setTimeout(() => {
        navigate(`/club/${clubId}`);
      }, 2000);
    } catch (err) {
      console.error("Error creating event:", err);
      setError(err instanceof Error ? err.message : "Failed to create event");
    } finally {
      setSubmitting(false);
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

  if (error && !success) {
    return (
      <DashboardLayout>
        <div className="space-y-6 max-w-2xl mx-auto">
          <Link to={clubId ? `/club/${clubId}` : "/clubs"}>
            <Button variant="ghost" className="gap-2 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <Card className="border-red-500/50 bg-red-50 dark:bg-red-950/20">
            <CardContent className="p-6 text-center text-red-600">
              {error}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <Link to={clubId ? `/club/${clubId}` : "/clubs"}>
          <Button variant="ghost" className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Club
          </Button>
        </Link>

        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2">Create Event</h1>
          <p className="text-muted-foreground">{clubName}</p>
        </div>

        {success && (
          <Card className="border-green-500/50 bg-green-50 dark:bg-green-950/20">
            <CardContent className="p-6 flex items-center gap-3 text-green-600">
              <CheckCircle className="h-5 w-5 flex-shrink-0" />
              <span>Event created successfully! Redirecting...</span>
            </CardContent>
          </Card>
        )}

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Event Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && !success && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded p-4 flex gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Event Name *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Annual Tech Talk"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your event in detail..."
                  rows={5}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(v) => handleSelectChange("category", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time *</Label>
                  <Input
                    id="startTime"
                    name="startTime"
                    type="time"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time *</Label>
                  <Input
                    id="endTime"
                    name="endTime"
                    type="time"
                    value={formData.endTime}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g., Room 101, Main Building"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">Event Image URL (Optional)</Label>
                <Input
                  id="image"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="gradient-primary shadow-glow flex-1"
                >
                  {submitting ? "Creating..." : "Create Event"}
                </Button>
                <Link to={clubId ? `/club/${clubId}` : "/clubs"}>
                  <Button variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default CreateEvent;
