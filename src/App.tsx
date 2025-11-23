import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Clubs from "./pages/Clubs";
import Events from "./pages/Events";
import Faculty from "./pages/Faculty";
import ClubProfile from "./pages/ClubProfile";
import CreateClub from "./pages/CreateClub";
import CreateEvent from "./pages/CreateEvent";
import FacultyDashboard from "./pages/FacultyDashboard";
import FacultyCommunities from "./pages/FacultyCommunities";
import CommunityApprovalsPage from "./pages/CommunityApprovalsPage";
import MemberApplicationsPage from "./pages/MemberApplicationsPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Applications from "./pages/admin/Applications";
import Analytics from "./pages/admin/Analytics";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <AuthProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* Student Routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute requiredRole="student">
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute requiredRole="student">
                  <Profile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/clubs" 
              element={
                <ProtectedRoute requiredRole="student">
                  <Clubs />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/events" 
              element={
                <ProtectedRoute requiredRole="student">
                  <Events />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/faculty" 
              element={
                <ProtectedRoute requiredRole="student">
                  <Faculty />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/club/:id" 
              element={
                <ProtectedRoute requiredRole="student">
                  <ClubProfile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/create-club" 
              element={
                <ProtectedRoute requiredRole="student">
                  <CreateClub />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/events/create" 
              element={
                <ProtectedRoute requiredRole="student">
                  <CreateEvent />
                </ProtectedRoute>
              } 
            />
            
            {/* Faculty Portal Routes */}
            <Route 
              path="/faculty-portal" 
              element={
                <ProtectedRoute requiredRole="faculty">
                  <FacultyDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/faculty-portal/communities" 
              element={
                <ProtectedRoute requiredRole="faculty">
                  <FacultyCommunities />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/faculty-portal/approvals/communities" 
              element={
                <ProtectedRoute requiredRole="faculty">
                  <CommunityApprovalsPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/faculty-portal/approvals/members" 
              element={
                <ProtectedRoute requiredRole="faculty">
                  <MemberApplicationsPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Admin Routes */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/applications" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <Applications />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/analytics" 
              element={
                <ProtectedRoute requiredRole="admin">
                  <Analytics />
                </ProtectedRoute>
              } 
            />
            
            {/* Catch all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </AuthProvider>
);

export default App;
