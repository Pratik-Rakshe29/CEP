import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { clubRequestService, memberApplicationService } from "@/config/firestore";
import FacultyPortalLayout from "@/components/layouts/FacultyPortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  ArrowRight,
  AlertCircle,
  Users,
} from "lucide-react";

const FacultyDashboard = () => {
  const { currentUser: authUser, facultyData, userType } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [pendingCommunities, setPendingCommunities] = useState(0);
  const [pendingApplications, setPendingApplications] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);
  const [declinedCount, setDeclinedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verify faculty access
    if (!authUser?.uid || userType !== "faculty") {
      if (authUser && userType !== "faculty") {
        navigate("/dashboard", { replace: true });
      } else if (!authUser) {
        navigate("/auth", { replace: true });
      }
      return;
    }

    const loadFacultyData = async () => {
      try {
        // Load pending club requests for this faculty
        const clubRequests = await clubRequestService.getPendingRequests(authUser.uid);
        setPendingCommunities(clubRequests.length);

        // Load member applications stats
        let totalPending = 0;
        let totalApproved = 0;
        let totalDeclined = 0;

        try {
          const allApps = await memberApplicationService.getAllApplications(authUser.uid);
          totalPending = allApps.filter((a) => a.status === "pending").length;
          totalApproved = allApps.filter((a) => a.status === "approved").length;
          totalDeclined = allApps.filter((a) => a.status === "declined").length;
        } catch (error) {
          console.warn("Could not load member applications:", error);
        }

        setPendingApplications(totalPending);
        setApprovedCount(totalApproved);
        setDeclinedCount(totalDeclined);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
        toast({
          title: "Warning",
          description: "Some data may not be available",
          variant: "default",
        });
      } finally {
        setLoading(false);
      }
    };

    loadFacultyData();
  }, [authUser, userType, navigate, toast]);

  if (loading) {
    return (
      <FacultyPortalLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </FacultyPortalLayout>
    );
  }

  const totalPending = pendingCommunities + pendingApplications;

  return (
    <FacultyPortalLayout pendingCount={totalPending}>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div>
          <h1 className="text-4xl font-bold">Welcome, {facultyData?.name || "Faculty Member"}</h1>
          <p className="text-muted-foreground mt-2">
            {facultyData?.designation || "Faculty"} • {facultyData?.department || "Department"}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Pending Communities */}
          <Card className="bg-gradient-to-br from-orange-50 to-orange-100/50 border-orange-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-orange-900 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Pending Communities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-700">
                {pendingCommunities}
              </div>
              <p className="text-xs text-orange-600 mt-1">Awaiting review</p>
            </CardContent>
          </Card>

          {/* Pending Applications */}
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-blue-900 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Pending Applications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-700">
                {pendingApplications}
              </div>
              <p className="text-xs text-blue-600 mt-1">Awaiting club head review</p>
            </CardContent>
          </Card>

          {/* Approved */}
          <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-green-900 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Approved
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-700">
                {approvedCount}
              </div>
              <p className="text-xs text-green-600 mt-1">Total approved</p>
            </CardContent>
          </Card>

          {/* Declined */}
          <Card className="bg-gradient-to-br from-red-50 to-red-100/50 border-red-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-red-900 flex items-center gap-2">
                <XCircle className="h-4 w-4" />
                Declined
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-700">
                {declinedCount}
              </div>
              <p className="text-xs text-red-600 mt-1">Total declined</p>
            </CardContent>
          </Card>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Communities Card */}
          <Card className="border-2 hover:border-green-400 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-green-600" />
                  My Communities
                </span>
              </CardTitle>
              <CardDescription>
                View and manage communities under your supervision
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Browse all communities you supervise, view member counts, and
                manage community details and activities.
              </p>
              <Button
                onClick={() => navigate("/faculty-portal/communities")}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 gap-2"
              >
                View My Communities <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          {/* Community Approvals Card */}
          <Card className="border-2 hover:border-purple-400 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-purple-600" />
                  Community Creation Requests
                </span>
                {pendingCommunities > 0 && (
                  <Badge variant="destructive" className="animate-pulse">
                    {pendingCommunities} New
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                Review and approve new community creation requests from students
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Students submit requests to create new communities. As faculty, you
                review and approve or decline based on institutional guidelines.
              </p>
              <Button
                onClick={() => navigate("/faculty-portal/approvals/communities")}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 gap-2"
              >
                View Requests <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Member Applications Card */}
        <Card className="border-2 hover:border-blue-400 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Member Applications Review
              </span>
              {pendingApplications > 0 && (
                <Badge variant="destructive" className="animate-pulse">
                  {pendingApplications} Pending
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Monitor and oversee member application reviews by club heads
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Club heads review student applications to join communities. You can
              view pending applications and ensure proper vetting of members.
            </p>
            <Button
              onClick={() => navigate("/faculty-portal/approvals/members")}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 gap-2"
            >
              View Applications <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Info Section */}
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Portal Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="text-purple-600 font-bold">✓</span> Approve/decline
                community creation requests
              </li>
              <li className="flex items-center gap-2">
                <span className="text-purple-600 font-bold">✓</span> Monitor member
                applications to your supervised clubs
              </li>
              <li className="flex items-center gap-2">
                <span className="text-purple-600 font-bold">✓</span> View detailed
                student profiles and backgrounds
              </li>
              <li className="flex items-center gap-2">
                <span className="text-purple-600 font-bold">✓</span> Manage approvals
                with feedback and decline reasons
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </FacultyPortalLayout>
  );
};

export default FacultyDashboard;
