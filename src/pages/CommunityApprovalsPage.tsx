import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { clubRequestService, ClubRequest } from "@/config/firestore";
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
import { CheckCircle2, XCircle, Clock, Search } from "lucide-react";

const CommunityApprovalsPage = () => {
  const { currentUser: authUser, refreshUserData } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [requests, setRequests] = useState<ClubRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<ClubRequest | null>(null);
  const [actionType, setActionType] = useState<"approve" | "decline" | null>(null);
  const [declineReason, setDeclineReason] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const loadRequests = async () => {
      if (!authUser?.uid) {
        navigate("/faculty-portal");
        return;
      }

      try {
        console.log("Loading requests for faculty:", authUser.uid);
        const allRequests = await clubRequestService.getFacultyRequests(authUser.uid);
        console.log("Successfully loaded requests:", allRequests);
        setRequests(allRequests);
      } catch (error) {
        console.error("Error loading requests:", error);
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error("Full error details:", errorMsg);
        toast({
          title: "Error",
          description: `Failed to load community requests: ${errorMsg}`,
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, [authUser, navigate, toast]);

  const handleApprove = async () => {
    if (!selectedRequest) return;

    setProcessing(true);
    try {
      await clubRequestService.approveRequest(
        selectedRequest.id,
        selectedRequest.clubId,
        authUser?.uid || ""
      );

      setRequests((prev) =>
        prev.map((req) =>
          req.id === selectedRequest.id
            ? { ...req, status: "Approved" as const }
            : req
        )
      );

      toast({
        title: "Success",
        description: `${selectedRequest.clubName} has been approved!`,
      });

      // Refresh local profile so supervisedClubs includes the newly created club
      try {
        await refreshUserData();
      } catch (err) {
        console.warn("Could not refresh user data after approval:", err);
      }

      setSelectedRequest(null);
      setActionType(null);
    } catch (error) {
      console.error("Error approving:", error);
      toast({
        title: "Error",
        description: "Failed to approve request",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleDecline = async () => {
    if (!selectedRequest || !declineReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for declining",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    try {
      await clubRequestService.declineRequest(
        selectedRequest.id,
        declineReason
      );

      setRequests((prev) =>
        prev.map((req) =>
          req.id === selectedRequest.id
            ? { ...req, status: "Declined" as const }
            : req
        )
      );

      toast({
        title: "Success",
        description: `${selectedRequest.clubName} has been declined.`,
      });

      setSelectedRequest(null);
      setActionType(null);
      setDeclineReason("");
    } catch (error) {
      console.error("Error declining:", error);
      toast({
        title: "Error",
        description: "Failed to decline request",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const pending = requests.filter((r) => r.status === "Pending");
  const approved = requests.filter((r) => r.status === "Approved");
  const declined = requests.filter((r) => r.status === "Declined");

  const getFilteredList = (list: ClubRequest[]) => {
    return list.filter(
      (req) =>
        req.clubName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case "declined":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "pending":
        return <Clock className="h-5 w-5 text-orange-600" />;
      default:
        return null;
    }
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
          <h1 className="text-3xl font-bold">Community Creation Requests</h1>
          <p className="text-muted-foreground mt-2">
            Review and approve new community creation requests from students
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search by community name, student, or category..."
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
                  {searchTerm ? "No matching pending requests" : "No pending requests"}
                </CardContent>
              </Card>
            ) : (
              getFilteredList(pending).map((request) => (
                <Card key={request.id} className="border-2 border-orange-200 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold">{request.clubName}</h3>
                        <p className="text-sm text-muted-foreground">
                          Requested by: <span className="font-medium">{request.studentName}</span>
                        </p>
                        <p className="text-xs text-muted-foreground">{request.studentEmail}</p>
                      </div>
                      <Badge className={getStatusColor("pending")} variant="outline">
                        {getStatusIcon("pending")}
                        Pending
                      </Badge>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Category</p>
                        <p className="text-sm">{request.category}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Description</p>
                        <p className="text-sm text-muted-foreground">{request.description}</p>
                      </div>
                      {request.mission && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Mission</p>
                          <p className="text-sm text-muted-foreground">{request.mission}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                        onClick={() => {
                          setSelectedRequest(request);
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
                          setSelectedRequest(request);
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
                  No approved requests yet
                </CardContent>
              </Card>
            ) : (
              getFilteredList(approved).map((request) => (
                <Card key={request.id} className="border-2 border-green-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold">{request.clubName}</h3>
                        <p className="text-sm text-muted-foreground">{request.studentName}</p>
                        <p className="text-xs text-muted-foreground">
                          {request.category}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-green-100 text-green-800 border-green-300" variant="outline">
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Approved
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-2">
                          {request.reviewedAt &&
                            new Date(request.reviewedAt).toLocaleDateString()}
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
                  No declined requests
                </CardContent>
              </Card>
            ) : (
              getFilteredList(declined).map((request) => (
                <Card key={request.id} className="border-2 border-red-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold">{request.clubName}</h3>
                        <p className="text-sm text-muted-foreground">{request.studentName}</p>
                      </div>
                      <Badge className="bg-red-100 text-red-800 border-red-300" variant="outline">
                        <XCircle className="h-4 w-4 mr-1" />
                        Declined
                      </Badge>
                    </div>
                    {request.rejectionReason && (
                      <div className="bg-red-50 border border-red-200 rounded p-3">
                        <p className="text-xs font-medium text-red-800 mb-1">Reason:</p>
                        <p className="text-sm text-red-700">{request.rejectionReason}</p>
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
            <AlertDialogTitle>Approve Club Request?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to approve the creation of <strong>{selectedRequest?.clubName}</strong> by{" "}
              <strong>{selectedRequest?.studentName}</strong>. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="bg-green-50 border border-green-200 rounded p-3 my-4">
            <p className="text-sm text-green-800">
              ✓ The community will be created and visible to all students.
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
            <AlertDialogTitle>Decline Club Request?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to decline <strong>{selectedRequest?.clubName}</strong>. Please provide a
              reason for the decline.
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

export default CommunityApprovalsPage;
