import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, CheckCircle, Loader } from "lucide-react";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { clubRequestService, facultyService, Faculty } from "@/config/firestore";

const CreateClub = () => {
  const navigate = useNavigate();
  const { userData, currentUser } = useAuth();

  const [formData, setFormData] = useState({
    clubName: "",
    category: "",
    description: "",
    mission: "",
    tags: "",
    facultyId: "",
  });

  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const categories = ["Academic", "Sports", "Arts", "Technology", "Service", "Other"];

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        setLoading(true);
        const facultyData = await facultyService.getAllFaculty();
        setFaculty(facultyData);
      } catch (err) {
        console.error("Error fetching faculty:", err);
        setError("Failed to load faculty members");
      } finally {
        setLoading(false);
      }
    };

    fetchFaculty();
  }, []);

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
      !formData.clubName.trim() ||
      !formData.category ||
      !formData.description.trim() ||
      !formData.facultyId
    ) {
      setError("Please fill in all required fields");
      return;
    }

    if (formData.clubName.length < 3) {
      setError("Club name must be at least 3 characters");
      return;
    }

    if (formData.description.length < 20) {
      setError("Description must be at least 20 characters");
      return;
    }

    setSubmitting(true);

    try {
      const tags = formData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      // Submit club request
      await clubRequestService.submitClubRequest({
        clubId: `club_${Date.now()}`, // Temporary ID, will be updated on approval
        clubName: formData.clubName,
        studentId: currentUser?.uid || "",
        studentName: userData?.name || "",
        studentEmail: userData?.email || "",
        facultyId: formData.facultyId,
        description: formData.description,
        category: formData.category,
        mission: formData.mission,
        tags,
        status: "Pending",
      });

      setSuccess(true);
      setFormData({
        clubName: "",
        category: "",
        description: "",
        mission: "",
        tags: "",
        facultyId: "",
      });

      // Redirect after 2 seconds
      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);
    } catch (err) {
      console.error("Error submitting club request:", err);
      setError(err instanceof Error ? err.message : "Failed to submit club request");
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

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-2">
            Create a New Club
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg">
            Submit your club for faculty approval. Once approved, your club will be live on campus.
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <Card className="border-green-500/50 bg-green-50 dark:bg-green-950/20">
            <CardContent className="p-4 flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-800 dark:text-green-200">
                  Club request submitted successfully!
                </p>
                <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                  Your faculty advisor will review and approve your club shortly. Redirecting to
                  dashboard...
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error Message */}
        {error && (
          <Card className="border-red-500/50 bg-red-50 dark:bg-red-950/20">
            <CardContent className="p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800 dark:text-red-200">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Form Card */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="font-display text-lg md:text-xl">Club Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Club Name */}
              <div className="space-y-2">
                <Label htmlFor="clubName" className="text-sm font-medium">
                  Club Name <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="clubName"
                  name="clubName"
                  placeholder="e.g., Coding Club, Photography Society"
                  value={formData.clubName}
                  onChange={handleInputChange}
                  disabled={submitting}
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground">
                  {formData.clubName.length}/50 characters
                </p>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm font-medium">
                  Category <span className="text-red-600">*</span>
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => handleSelectChange("category", value)}
                  disabled={submitting}
                >
                  <SelectTrigger id="category" className="h-10">
                    <SelectValue placeholder="Select a category" />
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

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium">
                  Description <span className="text-red-600">*</span>
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Describe your club, its purpose, and what members will do..."
                  value={formData.description}
                  onChange={handleInputChange}
                  disabled={submitting}
                  className="min-h-24 resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  {formData.description.length}/500 characters (minimum 20)
                </p>
              </div>

              {/* Mission */}
              <div className="space-y-2">
                <Label htmlFor="mission" className="text-sm font-medium">
                  Mission Statement
                </Label>
                <Textarea
                  id="mission"
                  name="mission"
                  placeholder="What is your club's mission? (Optional)"
                  value={formData.mission}
                  onChange={handleInputChange}
                  disabled={submitting}
                  className="min-h-20 resize-none"
                />
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <Label htmlFor="tags" className="text-sm font-medium">
                  Tags
                </Label>
                <Input
                  id="tags"
                  name="tags"
                  placeholder="e.g., programming, web, mobile (comma-separated)"
                  value={formData.tags}
                  onChange={handleInputChange}
                  disabled={submitting}
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground">
                  Separate tags with commas to help students find your club
                </p>
                {formData.tags && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.tags
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter((tag) => tag.length > 0)
                      .map((tag) => (
                        <Badge key={tag} variant="outline">
                          {tag}
                        </Badge>
                      ))}
                  </div>
                )}
              </div>

              {/* Faculty Advisor */}
              <div className="space-y-2">
                <Label htmlFor="facultyId" className="text-sm font-medium">
                  Faculty Advisor <span className="text-red-600">*</span>
                </Label>
                <Select
                  value={formData.facultyId}
                  onValueChange={(value) => handleSelectChange("facultyId", value)}
                  disabled={submitting}
                >
                  <SelectTrigger id="facultyId" className="h-10">
                    <SelectValue placeholder="Select a faculty advisor" />
                  </SelectTrigger>
                  <SelectContent>
                    {faculty.map((fac) => (
                      <SelectItem key={fac.id} value={fac.id}>
                        {fac.name} ({fac.department})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Your faculty advisor will review and approve your club request
                </p>
              </div>

              {/* Info Box */}
              <Card className="border-blue-500/30 bg-blue-50 dark:bg-blue-950/20">
                <CardContent className="p-4">
                  <p className="text-xs md:text-sm text-blue-800 dark:text-blue-200">
                    <strong>ℹ️ Note:</strong> Your club request will be sent to the selected faculty
                    advisor for review. They will approve or decline your request within 2-3 business
                    days. You'll receive a notification once they've made a decision.
                  </p>
                </CardContent>
              </Card>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/dashboard")}
                  disabled={submitting}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 gradient-primary shadow-glow"
                >
                  {submitting ? (
                    <>
                      <Loader className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit for Approval"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default CreateClub;
