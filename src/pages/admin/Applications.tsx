import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { FileText, Mail, User, Calendar, CheckCircle, XCircle } from "lucide-react";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const Applications = () => {
  const [selectedDialog, setSelectedDialog] = useState<number | null>(null);

  const mockApplications = [
    { id: 1, name: "Alice Johnson", studentId: "STU001", date: "Dec 10, 2024", score: 92, status: "Submitted" },
    { id: 2, name: "Bob Smith", studentId: "STU002", date: "Dec 11, 2024", score: 85, status: "Shortlisted" },
    { id: 3, name: "Carol White", studentId: "STU003", date: "Dec 12, 2024", score: 78, status: "Interview" },
    { id: 4, name: "David Brown", studentId: "STU004", date: "Dec 13, 2024", score: 95, status: "Accepted" },
    { id: 5, name: "Emma Davis", studentId: "STU005", date: "Dec 14, 2024", score: 88, status: "Submitted" },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Submitted": return "default";
      case "Shortlisted": return "secondary";
      case "Interview": return "outline";
      case "Accepted": return "default";
      case "Rejected": return "destructive";
      default: return "default";
    }
  };

  const filteredByStatus = (status: string) => {
    if (status === "all") return mockApplications;
    return mockApplications.filter(app => app.status === status);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl font-bold mb-2">Application Review</h1>
            <p className="text-muted-foreground">Manage and review club applications</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Mail className="h-4 w-4 mr-2" />
              Batch Email
            </Button>
            <Button className="gradient-primary">Update Status</Button>
          </div>
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full max-w-2xl grid-cols-6">
            <TabsTrigger value="all">All ({mockApplications.length})</TabsTrigger>
            <TabsTrigger value="Submitted">Submitted</TabsTrigger>
            <TabsTrigger value="Shortlisted">Shortlisted</TabsTrigger>
            <TabsTrigger value="Interview">Interview</TabsTrigger>
            <TabsTrigger value="Accepted">Accepted</TabsTrigger>
            <TabsTrigger value="Rejected">Rejected</TabsTrigger>
          </TabsList>

          {["all", "Submitted", "Shortlisted", "Interview", "Accepted", "Rejected"].map(status => (
            <TabsContent key={status} value={status} className="space-y-4 mt-6">
              <Card className="border-border/50">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b border-border bg-muted/30">
                        <tr>
                          <th className="p-4 text-left">
                            <Checkbox />
                          </th>
                          <th className="p-4 text-left font-display font-semibold">Name</th>
                          <th className="p-4 text-left font-display font-semibold">Student ID</th>
                          <th className="p-4 text-left font-display font-semibold">Submission Date</th>
                          <th className="p-4 text-left font-display font-semibold">Priority Score</th>
                          <th className="p-4 text-left font-display font-semibold">Status</th>
                          <th className="p-4 text-left font-display font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredByStatus(status).map((app) => (
                          <tr key={app.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                            <td className="p-4">
                              <Checkbox />
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">{app.name}</span>
                              </div>
                            </td>
                            <td className="p-4 text-muted-foreground">{app.studentId}</td>
                            <td className="p-4">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                {app.date}
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <div className="w-16 bg-muted rounded-full h-2">
                                  <div
                                    className="gradient-primary h-2 rounded-full"
                                    style={{ width: `${app.score}%` }}
                                  ></div>
                                </div>
                                <span className="text-sm font-medium">{app.score}</span>
                              </div>
                            </td>
                            <td className="p-4">
                              <Badge variant={getStatusColor(app.status)}>{app.status}</Badge>
                            </td>
                            <td className="p-4">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedDialog(app.id)}
                              >
                                <FileText className="h-4 w-4 mr-2" />
                                View
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        {/* Application Detail Dialog */}
        <Dialog open={selectedDialog !== null} onOpenChange={() => setSelectedDialog(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Application Details</DialogTitle>
            </DialogHeader>
            {selectedDialog && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Name</p>
                    <p className="font-medium">{mockApplications.find(a => a.id === selectedDialog)?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Student ID</p>
                    <p className="font-medium">{mockApplications.find(a => a.id === selectedDialog)?.studentId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Submission Date</p>
                    <p className="font-medium">{mockApplications.find(a => a.id === selectedDialog)?.date}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Priority Score</p>
                    <p className="font-medium">{mockApplications.find(a => a.id === selectedDialog)?.score}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Application Essay</p>
                  <Card className="bg-muted/30">
                    <CardContent className="p-4">
                      <p className="text-sm leading-relaxed">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Private Notes</p>
                  <textarea
                    className="w-full min-h-24 p-3 border border-border rounded-lg bg-background resize-none"
                    placeholder="Add private notes about this applicant..."
                  />
                </div>

                <div className="flex gap-3">
                  <Button className="flex-1 gap-2" variant="outline">
                    <CheckCircle className="h-4 w-4" />
                    Accept
                  </Button>
                  <Button className="flex-1 gap-2" variant="outline">
                    <XCircle className="h-4 w-4" />
                    Reject
                  </Button>
                  <Button className="flex-1 gap-2 gradient-primary">
                    <Mail className="h-4 w-4" />
                    Send Email
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Applications;
