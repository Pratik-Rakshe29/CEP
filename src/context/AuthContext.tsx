import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { auth } from "@/config/firebase";
import { userService, User, facultyService, Faculty } from "@/config/firestore";

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userData: User | null;
  facultyData: Faculty | null;
  userType: "student" | "faculty" | null;
  loading: boolean;
  signup: (email: string, password: string, userData: Omit<User, "id" | "createdAt" | "updatedAt">) => Promise<string>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [facultyData, setFacultyData] = useState<Faculty | null>(null);
  const [userType, setUserType] = useState<"student" | "faculty" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Set persistence
  useEffect(() => {
    setPersistence(auth, browserLocalPersistence).catch((err) => {
      console.error("Error setting persistence:", err);
    });
  }, []);

  // Subscribe to auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          // Try to fetch as student first
          const userDoc = await userService.getUser(user.uid);
          if (userDoc) {
            setUserData(userDoc);
            setFacultyData(null);
            setUserType("student");
          } else {
            // Try to fetch as faculty
            const facultyDoc = await facultyService.getFaculty(user.uid);
            if (facultyDoc) {
              setFacultyData(facultyDoc);
              setUserData(null);
              setUserType("faculty");
            }
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
          setError("Failed to load user data");
        }
      } else {
        setUserData(null);
        setFacultyData(null);
        setUserType(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signup = async (
    email: string,
    password: string,
    userData: Omit<User, "id" | "createdAt" | "updatedAt">
  ): Promise<string> => {
    try {
      setError(null);
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create user document in Firestore
      await userService.createUser(user.uid, userData);
      
      return user.uid;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Signup failed";
      setError(message);
      throw err;
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setError(null);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setError(message);
      throw err;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setError(null);
      await signOut(auth);
      setUserData(null);
      setFacultyData(null);
      setUserType(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Logout failed";
      setError(message);
      throw err;
    }
  };

  const value: AuthContextType = {
    currentUser,
    userData,
    facultyData,
    userType,
    loading,
    signup,
    login,
    logout,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
