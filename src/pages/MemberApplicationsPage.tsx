import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { memberApplicationService, MemberApplication, User } from "@/config/firestore";
import { userService } from "@/config/firestore";
import FacultyPortalLayout from "@/components/layouts/FacultyPortalLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Clock, Search, Award } from "lucide-react";

const MemberApplicationsPage = () => {
  const { currentUser: authUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [applications, setApplications] = useState<MemberApplication[]>([]);
  const [facultyUser, setFacultyUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApp, setSelectedApp] = useState<MemberApplication | null>(null);
  const [actionType, setActionType] = useState<"approve" | "decline" | null>(null);
  const [declineReason, setDeclineReason] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const loadApplications = async () => {
      if (!authUser?.uid) {
        navigate("/faculty-portal");
        return;
      }

      try {
        // Get faculty user
        const user = await userService.getUser(authUser.uid);
        setFacultyUser(user);

        if (!user || !user.facultyDetails?.supervisedClubs || user.facultyDetails.supervisedClubs.length === 0) {
          toast({
            title: "Info",
            description: "You don't have any supervised clubs",
            variant: "default",
          });
          setLoading(false);
          return;
        }

        // Get all applications for supervised clubs
        let allApps: MemberApplication[] = [];
        for (const clubId of user.facultyDetails.supervisedClubs) {
          const apps = await memberApplicationService.getAllApplications(clubId);
          allApps = [...allApps, ...apps];
        }

        setApplications(allApps);
      } catch (error) {
        console.error("Error loading applications:", error);
        toast({
          title: "Error",
          description: "Failed to load member applications",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, [authUser, navigate, toast]);

  const handleApprove = async () => {
    if (!selectedApp) return;

    setProcessing(true);
    try {
      await memberApplicationService.approveApplication(
        selectedApp.id,
        authUser?.uid || "",
        facultyUser?.name || "Faculty"
      );

      setApplications((prev) =>
        prev.map((app) =>
          app.id === selectedApp.id
            ? { ...app, status: "approved" }
            : app
        )
      );

      toast({
        title: "Success",
        description: `${selectedApp.studentName} has been approved!`,
      });

      setSelectedApp(null);
      setActionType(null);
    } catch (error) {
      console.error("Error approving:", error);
      toast({
        title: "Error",
        description: "Failed to approve application",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleDecline = async () => {
    if (!selectedApp || !declineReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for declining",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    try {
      await memberApplicationService.declineApplication(
        selectedApp.id,
        authUser?.uid || "",
        facultyUser?.name || "Faculty",
        declineReason
      );

      setApplications((prev) =>
        prev.map((app) =>
          app.id === selectedApp.id
            ? { ...app, status: "declined" }
            : app
        )
      );

      toast({
        title: "Success",
        description: `${selectedApp.studentName}'s application has been declined.`,
      });

      setSelectedApp(null);
      setActionType(null);
      setDeclineReason("");
    } catch (error) {
      console.error("Error declining:", error);
      toast({
        title: "Error",
        description: "Failed to decline application",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const pending = applications.filter((a) => a.status === "pending");
  const approved = applications.filter((a) => a.status === "approved");
  const declined = applications.filter((a) => a.status === "declined");

  const getFilteredList = (list: MemberApplication[]) => {
    return list.filter(
      (app) =>
        app.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.studentEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.clubName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 border-green-300";
      case "declined":
        return "bg-red-100 text-red-800 border-red-300";
      case "pending":
        return "bg-orange-100 text-orange-800 border-orange-300";
      default:
        return "";
    }
  };

  if (loading) {
    return (
      <FacultyPortalLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </FacultyPortalLayout>
    );
  }

  return (
    <FacultyPortalLayout pendingCount={pending.length}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Member Application Reviews</h1>
          <p className="text-muted-foreground mt-2">
            Monitor and oversee student applications to your supervised communities
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search by student name, email, or club..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending" className="gap-2">
              <Clock className="h-4 w-4" />
              Pending ({pending.length})
            </TabsTrigger>
            <TabsTrigger value="approved" className="gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Approved ({approved.length})
            </TabsTrigger>
            <TabsTrigger value="declined" className="gap-2">
              <XCircle className="h-4 w-4" />
              Declined ({declined.length})
            </TabsTrigger>
          </TabsList>

          {/* Pending Tab */}
          <TabsContent value="pending" className="space-y-4">
            {getFilteredList(pending).length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  {searchTerm ? "No matching pending applications" : "No pending applications"}
                </CardContent>
              </Card>
            ) : (
              getFilteredList(pending).map((app) => (
                <Card key={app.id} className="border-2 border-orange-200 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold">{app.studentName}</h3>
                        <p className="text-sm text-muted-foreground">{app.studentEmail}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Department: {app.studentDepartment}
                        </p>
                      </div>
                      <Badge className={getStatusColor("pending")} variant="outline">
                        <Clock className="h-4 w-4 mr-1" />
                        Pending
                      </Badge>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Applied to Club</p>
                        <p className="text-sm font-medium">{app.clubName}</p>
                      </div>

                      {app.studentBio && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Bio</p>
                          <p className="text-sm text-muted-foreground">{app.studentBio}</p>
                        </div>
                      )}

                      {app.studentSkills && app.studentSkills.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-2">Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {app.studentSkills.map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-xs">
                                <Award className="h-3 w-3 mr-1" />
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <p className="text-xs text-muted-foreground">
                        Applied on: {new Date(app.appliedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                        onClick={() => {
                          setSelectedApp(app);
                          setActionType("approve");
                        }}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1 gap-2"
                        onClick={() => {
                          setSelectedApp(app);
                          setActionType("decline");
                        }}
                      >
                        <XCircle className="h-4 w-4" />
                        Decline
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Approved Tab */}
          <TabsContent value="approved" className="space-y-4">
            {getFilteredList(approved).length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  No approved applications
                </CardContent>
              </Card>
            ) : (
              getFilteredList(approved).map((app) => (
                <Card key={app.id} className="border-2 border-green-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold">{app.studentName}</h3>
                        <p className="text-sm text-muted-foreground">{app.studentEmail}</p>
                        <p className="text-xs text-muted-foreground mt-1">Applied to: {app.clubName}</p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-green-100 text-green-800 border-green-300" variant="outline">
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Approved
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-2">
                          {app.reviewedAt &&
                            new Date(app.reviewedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Declined Tab */}
          <TabsContent value="declined" className="space-y-4">
            {getFilteredList(declined).length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  No declined applications
                </CardContent>
              </Card>
            ) : (
              getFilteredList(declined).map((app) => (
                <Card key={app.id} className="border-2 border-red-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold">{app.studentName}</h3>
                        <p className="text-sm text-muted-foreground">{app.studentEmail}</p>
                        <p className="text-xs text-muted-foreground mt-1">Applied to: {app.clubName}</p>
                      </div>
                      <Badge className="bg-red-100 text-red-800 border-red-300" variant="outline">
                        <XCircle className="h-4 w-4 mr-1" />
                        Declined
                      </Badge>
                    </div>
                    {app.declineReason && (
                      <div className="bg-red-50 border border-red-200 rounded p-3">
                        <p className="text-xs font-medium text-red-800 mb-1">Reason:</p>
                        <p className="text-sm text-red-700">{app.declineReason}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Approve Dialog */}
      <AlertDialog open={actionType === "approve"} onOpenChange={() => setActionType(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve Application?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to approve <strong>{selectedApp?.studentName}</strong>'s application to join{" "}
              <strong>{selectedApp?.clubName}</strong>. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="bg-green-50 border border-green-200 rounded p-3 my-4">
            <p className="text-sm text-green-800">
              ✓ The student will be added to the club immediately and notified.
            </p>
          </div>
          <div className="flex gap-3">
            <AlertDialogCancel disabled={processing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleApprove}
              disabled={processing}
              className="bg-green-600 hover:bg-green-700"
            >
              {processing ? "Approving..." : "Approve"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Decline Dialog */}
      <AlertDialog open={actionType === "decline"} onOpenChange={() => setActionType(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Decline Application?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to decline <strong>{selectedApp?.studentName}</strong>'s application. Please
              provide a reason.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 my-4">
            <Textarea
              placeholder="Reason for decline..."
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="min-h-24"
            />
          </div>
          <div className="flex gap-3">
            <AlertDialogCancel disabled={processing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDecline}
              disabled={processing || !declineReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              {processing ? "Declining..." : "Decline"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </FacultyPortalLayout>
  );
};

export default MemberApplicationsPage;
