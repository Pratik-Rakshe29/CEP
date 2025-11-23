import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Mail, Lock, User, IdCard, BookOpen, GraduationCap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signup, login, error: authError, userType, loading } = useAuth();
  
  const defaultTab = searchParams.get("tab") === "register" ? "register" : "signin";
  
  // Sign In State
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signInLoading, setSignInLoading] = useState(false);
  const [signInError, setSignInError] = useState("");
  
  // Sign Up State
  const [signUpName, setSignUpName] = useState("");
  const [signUpId, setSignUpId] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpConfirm, setSignUpConfirm] = useState("");
  const [signUpRole, setSignUpRole] = useState<"student" | "faculty">("student");
  const [signUpLoading, setSignUpLoading] = useState(false);
  const [signUpError, setSignUpError] = useState("");
  const [signUpDepartment, setSignUpDepartment] = useState("");
  const [signUpDesignation, setSignUpDesignation] = useState("");

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError("");
    setSignInLoading(true);
    
    try {
      if (!signInEmail || !signInPassword) {
        setSignInError("Please fill in all fields");
        setSignInLoading(false);
        return;
      }
      
      await login(signInEmail, signInPassword);
      // Don't navigate immediately - let the auth state update and determine user role
      // The ProtectedRoute will handle the redirect based on userType
    } catch (err) {
      setSignInError(err instanceof Error ? err.message : "Login failed");
      setSignInLoading(false);
    }
  };

  // Navigate after login is complete and userType is determined
  useEffect(() => {
    if (!loading && userType && !signInLoading) {
      const redirectPath = userType === "faculty" ? "/faculty-portal" : "/dashboard";
      navigate(redirectPath, { replace: true });
    }
  }, [userType, loading, signInLoading, navigate]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError("");
    setSignUpLoading(true);
    
    try {
      if (!signUpName || !signUpId || !signUpEmail || !signUpPassword || !signUpConfirm) {
        setSignUpError("Please fill in all fields");
        setSignUpLoading(false);
        return;
      }

      if (signUpRole === "faculty" && (!signUpDepartment || !signUpDesignation)) {
        setSignUpError("Please fill in department and designation");
        setSignUpLoading(false);
        return;
      }
      
      if (signUpPassword !== signUpConfirm) {
        setSignUpError("Passwords do not match");
        setSignUpLoading(false);
        return;
      }
      
      if (signUpPassword.length < 6) {
        setSignUpError("Password must be at least 6 characters");
        setSignUpLoading(false);
        return;
      }
      
      if (signUpRole === "student") {
        await signup(signUpEmail, signUpPassword, {
          name: signUpName,
          email: signUpEmail,
          studentId: signUpId,
          university: "State University",
          joinedClubs: [],
          registeredEvents: [],
          role: "student",
        });
      } else {
        // Faculty signup
        await signup(signUpEmail, signUpPassword, {
          name: signUpName,
          email: signUpEmail,
          department: signUpDepartment,
          designation: signUpDesignation,
          specializations: [],
          managedClubs: [],
          role: "faculty",
        });
      }
      
      navigate(signUpRole === "student" ? "/dashboard" : "/faculty-portal");
    } catch (err) {
      setSignUpError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setSignUpLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 gradient-hero opacity-5"></div>
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/20 rounded-full blur-3xl"></div>
      
      <div className="w-full max-w-md relative z-10">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
            <Sparkles className="w-7 h-7 text-primary-foreground" />
          </div>
          <span className="font-display text-3xl font-bold text-gradient">CampusLink</span>
        </Link>

        <Card className="shadow-elegant border-border/50 backdrop-blur-sm bg-card/95">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="font-display text-2xl font-bold text-center">Welcome</CardTitle>
            <CardDescription className="text-center">
              Sign in to your account or create a new one
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={defaultTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="signin" className="font-medium">Sign In</TabsTrigger>
                <TabsTrigger value="register" className="font-medium">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="space-y-4">
                <form onSubmit={handleSignIn} className="space-y-4">
                  {signInError && (
                    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
                      {signInError}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email or Student ID</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-email"
                        placeholder="student@university.edu"
                        className="pl-10"
                        value={signInEmail}
                        onChange={(e) => setSignInEmail(e.target.value)}
                        disabled={signInLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="signin-password">Password</Label>
                      <a href="#" className="text-sm text-primary hover:underline">
                        Forgot?
                      </a>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10"
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        disabled={signInLoading}
                      />
                    </div>
                  </div>
                  <Button 
                    className="w-full gradient-primary shadow-glow mt-6" 
                    size="lg"
                    type="submit"
                    disabled={signInLoading}
                  >
                    {signInLoading ? "Signing In..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="space-y-4">
                <form onSubmit={handleSignUp} className="space-y-4">
                  {signUpError && (
                    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
                      {signUpError}
                    </div>
                  )}
                  
                  {/* Role Selection */}
                  <div className="space-y-2">
                    <Label>I am a:</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSignUpRole("student")}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          signUpRole === "student"
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        }`}
                        disabled={signUpLoading}
                      >
                        <GraduationCap className="h-5 w-5 mx-auto mb-2" />
                        <p className="font-medium text-sm">Student</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSignUpRole("faculty")}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          signUpRole === "faculty"
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        }`}
                        disabled={signUpLoading}
                      >
                        <BookOpen className="h-5 w-5 mx-auto mb-2" />
                        <p className="font-medium text-sm">Faculty</p>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="register-name"
                        placeholder="John Doe"
                        className="pl-10"
                        value={signUpName}
                        onChange={(e) => setSignUpName(e.target.value)}
                        disabled={signUpLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-id">{signUpRole === "faculty" ? "Faculty ID" : "Student ID"}</Label>
                    <div className="relative">
                      <IdCard className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="register-id"
                        placeholder={signUpRole === "faculty" ? "FAC123456" : "STU123456"}
                        className="pl-10"
                        value={signUpId}
                        onChange={(e) => setSignUpId(e.target.value)}
                        disabled={signUpLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-email">University Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="register-email"
                        type="email"
                        placeholder="student@university.edu"
                        className="pl-10"
                        value={signUpEmail}
                        onChange={(e) => setSignUpEmail(e.target.value)}
                        disabled={signUpLoading}
                      />
                    </div>
                  </div>

                  {/* Faculty-Only Fields */}
                  {signUpRole === "faculty" && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="register-department">Department</Label>
                        <Input
                          id="register-department"
                          placeholder="e.g., Computer Science"
                          value={signUpDepartment}
                          onChange={(e) => setSignUpDepartment(e.target.value)}
                          disabled={signUpLoading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="register-designation">Designation</Label>
                        <Input
                          id="register-designation"
                          placeholder="e.g., Professor, Associate Professor"
                          value={signUpDesignation}
                          onChange={(e) => setSignUpDesignation(e.target.value)}
                          disabled={signUpLoading}
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="register-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="register-password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10"
                        value={signUpPassword}
                        onChange={(e) => setSignUpPassword(e.target.value)}
                        disabled={signUpLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-confirm">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="register-confirm"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10"
                        value={signUpConfirm}
                        onChange={(e) => setSignUpConfirm(e.target.value)}
                        disabled={signUpLoading}
                      />
                    </div>
                  </div>
                  <div className="bg-muted/50 border border-border rounded-lg p-3 text-sm text-muted-foreground">
                    📧 Email verification required after registration to activate your account
                  </div>
                  <Button 
                    className="w-full gradient-primary shadow-glow mt-6" 
                    size="lg"
                    type="submit"
                    disabled={signUpLoading}
                  >
                    {signUpLoading ? "Creating Account..." : "Create Account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
