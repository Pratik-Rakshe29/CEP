import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Clock, Loader, AlertCircle } from "lucide-react";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { clubRequestService, ClubRequest } from "@/config/firestore";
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

const FacultyDashboard = () => {
  const { facultyData, currentUser } = useAuth();
  const [requests, setRequests] = useState<ClubRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<ClubRequest | null>(null);
  const [actionType, setActionType] = useState<"approve" | "decline" | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!currentUser?.uid) return;

    const fetchRequests = async () => {
      try {
        setLoading(true);
        const requestsData = await clubRequestService.getFacultyRequests(currentUser.uid);
        setRequests(requestsData);
      } catch (err) {
        console.error("Error fetching requests:", err);
        setError("Failed to load club requests");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [currentUser?.uid]);

  const handleApprove = async () => {
    if (!selectedRequest) return;

    setProcessing(true);
    try {
      await clubRequestService.approveRequest(
        selectedRequest.id,
        selectedRequest.clubId,
        currentUser?.uid || ""
      );

      setRequests((prev) =>
        prev.map((req) =>
          req.id === selectedRequest.id
            ? { ...req, status: "Approved", reviewedAt: new Date() }
            : req
        )
      );

      setSelectedRequest(null);
      setActionType(null);
    } catch (err) {
      console.error("Error approving request:", err);
      setError("Failed to approve request");
    } finally {
      setProcessing(false);
    }
  };

  const handleDecline = async () => {
    if (!selectedRequest || !rejectionReason.trim()) {
      setError("Please provide a reason for declining");
      return;
    }

    setProcessing(true);
    try {
      await clubRequestService.declineRequest(selectedRequest.id, rejectionReason);

      setRequests((prev) =>
        prev.map((req) =>
          req.id === selectedRequest.id
            ? {
                ...req,
                status: "Declined",
                rejectionReason,
                reviewedAt: new Date(),
              }
            : req
        )
      );

      setSelectedRequest(null);
      setActionType(null);
      setRejectionReason("");
    } catch (err) {
      console.error("Error declining request:", err);
      setError("Failed to decline request");
    } finally {
      setProcessing(false);
    }
  };

  const pendingRequests = requests.filter((r) => r.status === "Pending");
  const approvedRequests = requests.filter((r) => r.status === "Approved");
  const declinedRequests = requests.filter((r) => r.status === "Declined");

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Approved":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "Declined":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "Pending":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return <Badge className="bg-green-600">Approved</Badge>;
      case "Declined":
        return <Badge variant="destructive">Declined</Badge>;
      case "Pending":
        return <Badge variant="outline">Pending</Badge>;
      default:
        return null;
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
      <div className="space-y-6 md:space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-2">
            Faculty Dashboard
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg">
            Manage club creation requests and oversee student organizations
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
          <Card className="border-border/50 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                Pending Requests
              </CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold font-display">
                {pendingRequests.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                Approved
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold font-display">
                {approvedRequests.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Active clubs</p>
            </CardContent>
          </Card>

          <Card className="border-border/50 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                Declined
              </CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold font-display">
                {declinedRequests.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Rejected</p>
            </CardContent>
          </Card>
        </div>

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

        {/* Requests Tabs */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="font-display text-lg md:text-xl">Club Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="pending" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="pending" className="text-xs sm:text-sm">
                  Pending ({pendingRequests.length})
                </TabsTrigger>
                <TabsTrigger value="approved" className="text-xs sm:text-sm">
                  Approved ({approvedRequests.length})
                </TabsTrigger>
                <TabsTrigger value="declined" className="text-xs sm:text-sm">
                  Declined ({declinedRequests.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="space-y-3 md:space-y-4">
                {pendingRequests.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No pending requests at the moment
                  </div>
                ) : (
                  pendingRequests.map((request) => (
                    <Card
                      key={request.id}
                      className="border-border/50 hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-4 md:p-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-display font-bold text-base md:text-lg mb-1 line-clamp-1">
                              {request.clubName}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              Requested by: <span className="font-medium">{request.studentName}</span>
                            </p>
                            <p className="text-xs md:text-sm text-muted-foreground mb-3">
                              {request.studentEmail}
                            </p>
                          </div>
                          {getStatusBadge(request.status)}
                        </div>

                        <div className="space-y-3 mb-4">
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">
                              Category
                            </p>
                            <p className="text-sm">{request.category}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">
                              Description
                            </p>
                            <p className="text-sm line-clamp-2">{request.description}</p>
                          </div>
                          {request.tags && request.tags.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-2">
                                Tags
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {request.tags.map((tag) => (
                                  <Badge key={tag} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <Button
                            size="sm"
                            className="flex-1 bg-green-600 hover:bg-green-700"
                            onClick={() => {
                              setSelectedRequest(request);
                              setActionType("approve");
                            }}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="flex-1"
                            onClick={() => {
                              setSelectedRequest(request);
                              setActionType("decline");
                            }}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Decline
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="approved" className="space-y-3 md:space-y-4">
                {approvedRequests.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No approved requests yet
                  </div>
                ) : (
                  approvedRequests.map((request) => (
                    <Card
                      key={request.id}
                      className="border-border/50 border-green-500/30 hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-4 md:p-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-display font-bold text-base md:text-lg line-clamp-1">
                                {request.clubName}
                              </h3>
                              {getStatusBadge(request.status)}
                            </div>
                            <p className="text-sm text-muted-foreground mb-1">
                              By: {request.studentName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Approved on:{" "}
                              {request.reviewedAt
                                ? new Date(request.reviewedAt).toLocaleDateString()
                                : "N/A"}
                            </p>
                          </div>
                          <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="declined" className="space-y-3 md:space-y-4">
                {declinedRequests.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No declined requests
                  </div>
                ) : (
                  declinedRequests.map((request) => (
                    <Card
                      key={request.id}
                      className="border-border/50 border-red-500/30 hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-4 md:p-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-display font-bold text-base md:text-lg line-clamp-1">
                                {request.clubName}
                              </h3>
                              {getStatusBadge(request.status)}
                            </div>
                            <p className="text-sm text-muted-foreground mb-1">
                              By: {request.studentName}
                            </p>
                          </div>
                          <XCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
                        </div>
                        {request.rejectionReason && (
                          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded p-3">
                            <p className="text-xs font-medium text-red-800 dark:text-red-200 mb-1">
                              Reason for Decline:
                            </p>
                            <p className="text-sm text-red-700 dark:text-red-300">
                              {request.rejectionReason}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Approval Dialog */}
      <AlertDialog open={actionType === "approve"} onOpenChange={() => setActionType(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve Club Request?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to approve the creation of <strong>{selectedRequest?.clubName}</strong>{" "}
              by <strong>{selectedRequest?.studentName}</strong>. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded p-3 my-4">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              ✓ The club will be created and the student will be notified of approval.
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
              You are about to decline the creation of <strong>{selectedRequest?.clubName}</strong>.
              Please provide a reason for the decline.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 my-4">
            <Textarea
              placeholder="Enter reason for declining this club request..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="min-h-24"
            />
          </div>
          <div className="flex gap-3">
            <AlertDialogCancel disabled={processing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDecline}
              disabled={processing || !rejectionReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              {processing ? "Declining..." : "Decline"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
};

export default FacultyDashboard;
