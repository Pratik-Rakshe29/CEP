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
import { auth, db } from "@/config/firebase";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { userService, User, facultyService, Faculty } from "@/config/firestore";

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userData: User | null;
  facultyData: Faculty | null;
  userType: "student" | "faculty" | null;
  loading: boolean;
  signup: (email: string, password: string, userData: (Omit<User, "id" | "createdAt" | "updatedAt"> & { role?: "student" }) | Omit<Faculty, "id" | "createdAt" | "updatedAt">) => Promise<string>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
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
    // Keep a reference to the real-time profile unsubscribe so we can cleanup
    let profileUnsubscribe: null | (() => void) = null;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // Clean up any previous profile listener
      if (profileUnsubscribe) {
        try {
          profileUnsubscribe();
        } catch (e) {
          // ignore
        }
        profileUnsubscribe = null;
      }

      setCurrentUser(user);
      if (user) {
        setLoading(true);
        try {
          // Decide which collection holds the profile, then attach a snapshot listener
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            // Attach realtime listener to users/{uid}
            profileUnsubscribe = onSnapshot(userRef, (snap) => {
              if (snap.exists()) {
                const data = { id: snap.id, ...snap.data() } as User;
                setUserData(data);
                setFacultyData(null);
                setUserType("student");
              } else {
                setUserData(null);
              }
              setLoading(false);
            }, (err) => {
              console.error("User snapshot error:", err);
            });
          } else {
            // Try faculty collection
            const facultyRef = doc(db, "faculty", user.uid);
            const facultySnap = await getDoc(facultyRef);
            if (facultySnap.exists()) {
              profileUnsubscribe = onSnapshot(facultyRef, (snap) => {
                if (snap.exists()) {
                  const data = { id: snap.id, ...snap.data() } as Faculty;
                  setFacultyData(data);
                  setUserData(null);
                  setUserType("faculty");
                } else {
                  setFacultyData(null);
                }
                setLoading(false);
              }, (err) => {
                console.error("Faculty snapshot error:", err);
              });
            } else {
              // No profile found
              setUserData(null);
              setFacultyData(null);
              setUserType(null);
              setLoading(false);
            }
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
          setError("Failed to load user data");
          setLoading(false);
        }
      } else {
        setUserData(null);
        setFacultyData(null);
        setUserType(null);
        setLoading(false);
      }
    });

    // cleanup for the outer effect: unsubscribe auth listener and any profile listener
    return () => {
      try {
        unsubscribe();
      } catch (e) {
        // ignore
      }
      if (profileUnsubscribe) {
        try {
          profileUnsubscribe();
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);

  // Allow manual refresh of the stored user/faculty profile
  const refreshUserData = async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const userDoc = await userService.getUser(user.uid);
      if (userDoc) {
        setUserData(userDoc);
        setFacultyData(null);
        setUserType("student");
        return;
      }

      const facultyDoc = await facultyService.getFaculty(user.uid);
      if (facultyDoc) {
        setFacultyData(facultyDoc);
        setUserData(null);
        setUserType("faculty");
        return;
      }
    } catch (err) {
      console.error("Error refreshing user data:", err);
    }
  };

  const signup = async (
    email: string,
    password: string,
    userData: (Omit<User, "id" | "createdAt" | "updatedAt"> & { role?: "student" }) | Omit<Faculty, "id" | "createdAt" | "updatedAt">
  ): Promise<string> => {
    try {
      setError(null);
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      
      // Check if it's a faculty signup by checking for faculty-specific properties
      if ("specializations" in userData) {
        // Create faculty document in Firestore
        const facultyData = userData as Omit<Faculty, "id" | "createdAt" | "updatedAt">;
        await facultyService.createFaculty(user.uid, facultyData);
      } else {
        // Create user document in Firestore
        const studentData = userData as Omit<User, "id" | "createdAt" | "updatedAt">;
        await userService.createUser(user.uid, studentData);
      }
      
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
    refreshUserData,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
