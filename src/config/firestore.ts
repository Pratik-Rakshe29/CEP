import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  QueryConstraint,
  WriteBatch,
  writeBatch,
  arrayUnion,
  increment,
} from "firebase/firestore";
import { db } from "./firebase";

// ==================== DIAGNOSTIC HELPER ====================
export const diagnosticService = {
  async testFirebaseConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      console.log("Testing Firebase connection...");
      // Try to read a non-existent doc (fast, no permissions issues)
      const testRef = doc(db, "test", "connection-check");
      await getDoc(testRef);
      console.log("Firebase connection: OK");
      return { connected: true, message: "Firebase is connected" };
    } catch (error) {
      console.error("Firebase connection error:", error);
      return { connected: false, message: String(error) };
    }
  },

  async testClubRequestsCollection(): Promise<{ accessible: boolean; count: number; message: string }> {
    try {
      console.log("Testing clubRequests collection access...");
      const q = query(collection(db, "clubRequests"), limit(1));
      const snapshot = await getDocs(q);
      console.log("clubRequests collection: accessible, docs:", snapshot.size);
      return { accessible: true, count: snapshot.size, message: "Collection is accessible" };
    } catch (error) {
      console.error("clubRequests collection error:", error);
      return { accessible: false, count: 0, message: String(error) };
    }
  },
};

// ==================== USER SERVICE ====================

export interface User {
  id: string;
  name: string;
  email: string;
  studentId: string;
  university: string;
  bio?: string;
  avatar?: string;
  joinedClubs: string[];
  registeredEvents: string[];
  // Role-based access
  role: "student" | "faculty" | "admin";
  department?: string;
  // Faculty-specific fields
  facultyDetails?: {
    title: string; // Professor, Associate Professor, etc.
    specialization: string[];
    supervisedClubs: string[];
    approvingAuthority: boolean;
  };
  // Profile Management Fields
  headline?: string;
  location?: string;
  phone?: string;
  website?: string;
  resume?: string;
  skills?: string[];
  experience?: {
    title: string;
    organization: string;
    startDate: string;
    endDate: string;
    description: string;
  }[];
  education?: {
    school: string;
    degree: string;
    field: string;
    graduationYear: string;
  }[];
  socialLinks?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

// ==================== COMMUNITY CREATION REQUEST ====================

export interface CommunityRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  facultyId: string;
  communityName: string;
  category: string;
  description: string;
  mission?: string;
  proposedMembers?: string[];
  status: "pending" | "under_review" | "approved" | "declined";
  createdAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  declineReason?: string;
  feedback?: string;
}

// ==================== MEMBER APPLICATION ====================

export interface MemberApplication {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentDepartment: string;
  clubId: string;
  clubName: string;
  status: "pending" | "approved" | "declined";
  appliedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string; // Club head ID
  declineReason?: string;
  studentBio?: string;
  studentSkills?: string[];
}

// ==================== APPROVAL LOG ====================

export interface ApprovalLog {
  id: string;
  type: "community_creation" | "member_application";
  requestId: string;
  approvedBy: string;
  approverName: string;
  action: "approved" | "declined";
  timestamp: Date;
  notes?: string;
}

export const userService = {
  async createUser(uid: string, userData: Omit<User, "id" | "createdAt" | "updatedAt">) {
    try {
      await setDoc(doc(db, "users", uid), {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error creating user:", error);
      throw error;
    }
  },

  async getUser(uid: string): Promise<User | null> {
    try {
      const docSnap = await getDoc(doc(db, "users", uid));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as User;
      }
      return null;
    } catch (error) {
      console.error("Error getting user:", error);
      throw error;
    }
  },

  async updateUser(uid: string, updates: Partial<User>) {
    try {
      await updateDoc(doc(db, "users", uid), {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating user:", error);
      throw error;
    }
  },

  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() } as User;
      }
      return null;
    } catch (error) {
      console.error("Error getting user by email:", error);
      throw error;
    }
  },
};

// ==================== PROFILE SERVICE ====================

export const profileService = {
  // Update profile headline
  async updateHeadline(uid: string, headline: string) {
    try {
      await updateDoc(doc(db, "users", uid), {
        headline,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating headline:", error);
      throw error;
    }
  },

  // Update location and contact info
  async updateContactInfo(uid: string, data: {
    location?: string;
    phone?: string;
    website?: string;
  }) {
    try {
      await updateDoc(doc(db, "users", uid), {
        ...data,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating contact info:", error);
      throw error;
    }
  },

  // Add skill
  async addSkill(uid: string, skill: string) {
    try {
      const user = await userService.getUser(uid);
      if (!user) throw new Error("User not found");
      
      const skills = user.skills || [];
      if (!skills.includes(skill)) {
        await updateDoc(doc(db, "users", uid), {
          skills: [...skills, skill],
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error("Error adding skill:", error);
      throw error;
    }
  },

  // Remove skill
  async removeSkill(uid: string, skill: string) {
    try {
      const user = await userService.getUser(uid);
      if (!user) throw new Error("User not found");
      
      const skills = user.skills || [];
      await updateDoc(doc(db, "users", uid), {
        skills: skills.filter(s => s !== skill),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error removing skill:", error);
      throw error;
    }
  },

  // Add experience
  async addExperience(uid: string, experience: {
    title: string;
    organization: string;
    startDate: string;
    endDate: string;
    description: string;
  }) {
    try {
      const user = await userService.getUser(uid);
      if (!user) throw new Error("User not found");
      
      const experiences = user.experience || [];
      await updateDoc(doc(db, "users", uid), {
        experience: [...experiences, experience],
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error adding experience:", error);
      throw error;
    }
  },

  // Add education
  async addEducation(uid: string, education: {
    school: string;
    degree: string;
    field: string;
    graduationYear: string;
  }) {
    try {
      const user = await userService.getUser(uid);
      if (!user) throw new Error("User not found");
      
      const educations = user.education || [];
      await updateDoc(doc(db, "users", uid), {
        education: [...educations, education],
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error adding education:", error);
      throw error;
    }
  },

  // Update social links
  async updateSocialLinks(uid: string, socialLinks: {
    linkedin?: string;
    github?: string;
    twitter?: string;
  }) {
    try {
      await updateDoc(doc(db, "users", uid), {
        socialLinks,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating social links:", error);
      throw error;
    }
  },

  // Upload resume
  async updateResume(uid: string, resumeUrl: string) {
    try {
      await updateDoc(doc(db, "users", uid), {
        resume: resumeUrl,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating resume:", error);
      throw error;
    }
  },
};

// ==================== FACULTY SERVICE ====================

export const communityRequestService = {
  // Create community creation request
  async createRequest(data: Omit<CommunityRequest, "id" | "createdAt">) {
    try {
      const docRef = doc(collection(db, "communityRequests"));
      await setDoc(docRef, {
        ...data,
        createdAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error creating community request:", error);
      throw error;
    }
  },

  // Get pending requests for faculty
  async getPendingRequests(facultyId: string): Promise<CommunityRequest[]> {
    try {
      const q = query(
        collection(db, "communityRequests"),
        where("facultyId", "==", facultyId),
        where("status", "==", "pending"),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as CommunityRequest));
    } catch (error) {
      console.error("Error getting pending requests:", error);
      throw error;
    }
  },

  // Get all requests (pending, approved, declined) for faculty
  async getAllRequests(facultyId: string): Promise<CommunityRequest[]> {
    try {
      const q = query(
        collection(db, "communityRequests"),
        where("facultyId", "==", facultyId),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as CommunityRequest));
    } catch (error) {
      console.error("Error getting all requests:", error);
      throw error;
    }
  },

  // Approve community request
  async approveRequest(requestId: string, facultyId: string, facultyName: string) {
    try {
      // Read the request to get community details
      const reqSnap = await getDoc(doc(db, "communityRequests", requestId));
      if (!reqSnap.exists()) throw new Error("Request not found");
      const req = reqSnap.data() as CommunityRequest;

      // Create the club based on request
      const clubId = await (async () => {
        const clubData = {
          name: req.communityName,
          category: req.category,
          description: req.description,
          mission: req.mission || "",
          image: "",
          members: [] as string[],
          leadership: { president: facultyId },
          tags: [] as string[],
          status: "Open" as const,
          email: req.studentEmail || "",
          memberCount: 0,
        };

        return await (async () => {
          try {
            return await clubService.createClub(clubData as any);
          } catch (err) {
            const newDocRef = doc(collection(db, "clubs"));
            await setDoc(newDocRef, {
              ...clubData,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
            return newDocRef.id;
          }
        })();
      })();

      // Update the community request to approved and link created club
      await updateDoc(doc(db, "communityRequests", requestId), {
        status: "approved",
        reviewedBy: facultyId,
        reviewedAt: new Date(),
        linkedClubId: clubId,
      });

      // Add club to faculty record (faculty collection)
      try {
        await updateDoc(doc(db, "faculty", facultyId), {
          managedClubs: arrayUnion(clubId),
          updatedAt: new Date(),
        });
      } catch (err) {
        console.warn("Could not update faculty collection managedClubs:", err);
      }

      // Also add to users collection's nested facultyDetails.supervisedClubs if present
      try {
        const userSnap = await getDoc(doc(db, "users", facultyId));
        if (userSnap.exists()) {
          await updateDoc(doc(db, "users", facultyId), {
            ["facultyDetails.supervisedClubs"]: arrayUnion(clubId),
            updatedAt: new Date(),
          } as any);
        }
      } catch (err) {
        console.warn("Could not update users collection supervisedClubs:", err);
      }

      // Log approval
      await setDoc(doc(collection(db, "approvalLogs")), {
        type: "community_creation",
        requestId,
        approvedBy: facultyId,
        approverName: facultyName,
        action: "approved",
        timestamp: new Date(),
        notes: `Created club ${clubId}`,
      } as ApprovalLog);
    } catch (error) {
      console.error("Error approving request:", error);
      throw error;
    }
  },

  // Decline community request
  async declineRequest(requestId: string, facultyId: string, facultyName: string, reason: string) {
    try {
      await updateDoc(doc(db, "communityRequests", requestId), {
        status: "declined",
        reviewedBy: facultyId,
        reviewedAt: new Date(),
        declineReason: reason,
      });

      // Log decline
      await setDoc(doc(collection(db, "approvalLogs")), {
        type: "community_creation",
        requestId,
        approvedBy: facultyId,
        approverName: facultyName,
        action: "declined",
        timestamp: new Date(),
        notes: reason,
      } as ApprovalLog);
    } catch (error) {
      console.error("Error declining request:", error);
      throw error;
    }
  },
};

export const memberApplicationService = {
  // Create member application
  async createApplication(data: Omit<MemberApplication, "id" | "appliedAt">) {
    try {
      const docRef = doc(collection(db, "memberApplications"));
      await setDoc(docRef, {
        ...data,
        appliedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error creating member application:", error);
      throw error;
    }
  },

  // Get pending applications for club head
  async getPendingApplications(clubId: string): Promise<MemberApplication[]> {
    try {
      const q = query(
        collection(db, "memberApplications"),
        where("clubId", "==", clubId),
        where("status", "==", "pending"),
        orderBy("appliedAt", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as MemberApplication));
    } catch (error) {
      console.error("Error getting pending applications:", error);
      throw error;
    }
  },

  // Get all applications for club head
  async getAllApplications(clubId: string): Promise<MemberApplication[]> {
    try {
      const q = query(
        collection(db, "memberApplications"),
        where("clubId", "==", clubId),
        orderBy("appliedAt", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as MemberApplication));
    } catch (error) {
      console.error("Error getting all applications:", error);
      throw error;
    }
  },

  // Approve application
  async approveApplication(appId: string, clubHeadId: string, clubHeadName: string) {
    try {
      const appSnap = await getDoc(doc(db, "memberApplications", appId));
      if (!appSnap.exists()) throw new Error("Application not found");

      const app = appSnap.data() as MemberApplication;

      await updateDoc(doc(db, "memberApplications", appId), {
        status: "approved",
        reviewedBy: clubHeadId,
        reviewedAt: new Date(),
      });

      // Add student to club members
      await updateDoc(doc(db, "clubs", app.clubId), {
        members: arrayUnion(app.studentId),
        memberCount: increment(1),
      });

      // Log approval
      await setDoc(doc(collection(db, "approvalLogs")), {
        type: "member_application",
        requestId: appId,
        approvedBy: clubHeadId,
        approverName: clubHeadName,
        action: "approved",
        timestamp: new Date(),
      } as ApprovalLog);
    } catch (error) {
      console.error("Error approving application:", error);
      throw error;
    }
  },

  // Decline application
  async declineApplication(appId: string, clubHeadId: string, clubHeadName: string, reason: string) {
    try {
      await updateDoc(doc(db, "memberApplications", appId), {
        status: "declined",
        reviewedBy: clubHeadId,
        reviewedAt: new Date(),
        declineReason: reason,
      });

      // Log decline
      await setDoc(doc(collection(db, "approvalLogs")), {
        type: "member_application",
        requestId: appId,
        approvedBy: clubHeadId,
        approverName: clubHeadName,
        action: "declined",
        timestamp: new Date(),
        notes: reason,
      } as ApprovalLog);
    } catch (error) {
      console.error("Error declining application:", error);
      throw error;
    }
  },
};

// ==================== CLUBS SERVICE ====================

export interface Club {
  id: string;
  name: string;
  category: string;
  description: string;
  mission?: string;
  image?: string;
  members: string[]; // user IDs
  leadership: {
    president: string;
    vicePresident?: string;
    treasurer?: string;
    eventCoordinator?: string;
  };
  tags: string[];
  status: "Open" | "Closed";
  website?: string;
  email: string;
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
  };
  memberCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export const clubService = {
  async createClub(clubData: Omit<Club, "id" | "createdAt" | "updatedAt">) {
    try {
      const docRef = doc(collection(db, "clubs"));
      await setDoc(docRef, {
        ...clubData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error creating club:", error);
      throw error;
    }
  },

  async getClub(clubId: string): Promise<Club | null> {
    try {
      const docSnap = await getDoc(doc(db, "clubs", clubId));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Club;
      }
      return null;
    } catch (error) {
      console.error("Error getting club:", error);
      throw error;
    }
  },

  async getAllClubs(): Promise<Club[]> {
    try {
      console.log("Fetching all clubs from Firestore...");
      const q = query(collection(db, "clubs"));
      const querySnapshot = await getDocs(q);
      console.log(`Found ${querySnapshot.docs.length} clubs`);
      
      const clubs = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Club[];
      
      // Sort by memberCount in memory (no index required)
      return clubs.sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0));
    } catch (error) {
      console.error("Error getting all clubs:", error);
      throw error;
    }
  },

  async getClubsByCategory(category: string): Promise<Club[]> {
    try {
      const q = query(
        collection(db, "clubs"),
        where("category", "==", category)
      );
      const querySnapshot = await getDocs(q);
      
      const clubs = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Club[];
      
      // Sort by memberCount in memory
      return clubs.sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0));
    } catch (error) {
      console.error("Error getting clubs by category:", error);
      throw error;
    }
  },

  async updateClub(clubId: string, updates: Partial<Club>) {
    try {
      await updateDoc(doc(db, "clubs", clubId), {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating club:", error);
      throw error;
    }
  },

  async joinClub(clubId: string, userId: string) {
    try {
      const club = await this.getClub(clubId);
      if (club && !club.members.includes(userId)) {
        await updateDoc(doc(db, "clubs", clubId), {
          members: [...club.members, userId],
          memberCount: club.memberCount + 1,
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error("Error joining club:", error);
      throw error;
    }
  },

  async leaveClub(clubId: string, userId: string) {
    try {
      const club = await this.getClub(clubId);
      if (club && club.members.includes(userId)) {
        await updateDoc(doc(db, "clubs", clubId), {
          members: club.members.filter((id) => id !== userId),
          memberCount: Math.max(0, club.memberCount - 1),
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error("Error leaving club:", error);
      throw error;
    }
  },
};

// ==================== EVENTS SERVICE ====================

export interface Event {
  id: string;
  name: string;
  clubId: string;
  description: string;
  date: Date;
  startTime: string;
  endTime: string;
  location: string;
  attendees: string[]; // user IDs
  attendeeCount: number;
  category: string;
  image?: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const eventService = {
  async createEvent(eventData: Omit<Event, "id" | "createdAt" | "updatedAt">) {
    try {
      const docRef = doc(collection(db, "events"));
      await setDoc(docRef, {
        ...eventData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error creating event:", error);
      throw error;
    }
  },

  async getEvent(eventId: string): Promise<Event | null> {
    try {
      const docSnap = await getDoc(doc(db, "events", eventId));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Event;
      }
      return null;
    } catch (error) {
      console.error("Error getting event:", error);
      throw error;
    }
  },

  async getUpcomingEvents(): Promise<Event[]> {
    try {
      const now = new Date();
      const q = query(
        collection(db, "events"),
        where("date", ">=", now),
        orderBy("date", "asc"),
        limit(50)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Event[];
    } catch (error) {
      console.error("Error getting upcoming events:", error);
      throw error;
    }
  },

  async getEventsByClub(clubId: string): Promise<Event[]> {
    try {
      const q = query(
        collection(db, "events"),
        where("clubId", "==", clubId),
        orderBy("date", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Event[];
    } catch (error) {
      console.error("Error getting events by club:", error);
      throw error;
    }
  },

  async updateEvent(eventId: string, updates: Partial<Event>) {
    try {
      await updateDoc(doc(db, "events", eventId), {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating event:", error);
      throw error;
    }
  },

  async registerForEvent(eventId: string, userId: string) {
    try {
      const event = await this.getEvent(eventId);
      if (event && !event.attendees.includes(userId)) {
        await updateDoc(doc(db, "events", eventId), {
          attendees: [...event.attendees, userId],
          attendeeCount: event.attendeeCount + 1,
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error("Error registering for event:", error);
      throw error;
    }
  },

  async unregisterFromEvent(eventId: string, userId: string) {
    try {
      const event = await this.getEvent(eventId);
      if (event && event.attendees.includes(userId)) {
        await updateDoc(doc(db, "events", eventId), {
          attendees: event.attendees.filter((id) => id !== userId),
          attendeeCount: Math.max(0, event.attendeeCount - 1),
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error("Error unregistering from event:", error);
      throw error;
    }
  },
};

// ==================== APPLICATIONS SERVICE ====================

export interface Application {
  id: string;
  clubId: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  studentId: string;
  status: "Submitted" | "Shortlisted" | "Interview" | "Accepted" | "Rejected";
  priorityScore: number;
  submissionDate: Date;
  updatedAt: Date;
}

export const applicationService = {
  async submitApplication(appData: Omit<Application, "id" | "submissionDate" | "updatedAt">) {
    try {
      const docRef = doc(collection(db, "applications"));
      await setDoc(docRef, {
        ...appData,
        submissionDate: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error submitting application:", error);
      throw error;
    }
  },

  async getApplication(appId: string): Promise<Application | null> {
    try {
      const docSnap = await getDoc(doc(db, "applications", appId));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Application;
      }
      return null;
    } catch (error) {
      console.error("Error getting application:", error);
      throw error;
    }
  },

  async getClubApplications(clubId: string): Promise<Application[]> {
    try {
      const q = query(
        collection(db, "applications"),
        where("clubId", "==", clubId),
        orderBy("submissionDate", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Application[];
    } catch (error) {
      console.error("Error getting club applications:", error);
      throw error;
    }
  },

  async updateApplicationStatus(appId: string, status: Application["status"]) {
    try {
      await updateDoc(doc(db, "applications", appId), {
        status,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating application status:", error);
      throw error;
    }
  },
};

// ==================== ANALYTICS SERVICE ====================

export interface Analytics {
  id: string;
  clubId: string;
  membersCount: number;
  eventsHosted: number;
  attendanceRate: number;
  conversionRate: number;
  date: Date;
}

export const analyticsService = {
  async recordAnalytics(analyticsData: Omit<Analytics, "id" | "date">) {
    try {
      const docRef = doc(collection(db, "analytics"));
      await setDoc(docRef, {
        ...analyticsData,
        date: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error recording analytics:", error);
      throw error;
    }
  },

  async getClubAnalytics(clubId: string): Promise<Analytics[]> {
    try {
      const q = query(
        collection(db, "analytics"),
        where("clubId", "==", clubId),
        orderBy("date", "desc"),
        limit(30)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Analytics[];
    } catch (error) {
      console.error("Error getting club analytics:", error);
      throw error;
    }
  },
};

// ==================== CLUB REQUEST SERVICE ====================

export interface ClubRequest {
  id: string;
  clubId: string;
  clubName: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  facultyId: string;
  description: string;
  category: string;
  mission?: string;
  tags: string[];
  status: "Pending" | "Approved" | "Declined";
  rejectionReason?: string;
  requestedAt: Date;
  reviewedAt?: Date;
  updatedAt: Date;
}

export const clubRequestService = {
  async submitClubRequest(requestData: Omit<ClubRequest, "id" | "requestedAt" | "updatedAt">) {
    try {
      const docRef = doc(collection(db, "clubRequests"));
      await setDoc(docRef, {
        ...requestData,
        requestedAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error submitting club request:", error);
      throw error;
    }
  },

  async getClubRequest(requestId: string): Promise<ClubRequest | null> {
    try {
      const docSnap = await getDoc(doc(db, "clubRequests", requestId));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as ClubRequest;
      }
      return null;
    } catch (error) {
      console.error("Error getting club request:", error);
      throw error;
    }
  },

  async getFacultyRequests(facultyId: string): Promise<ClubRequest[]> {
    try {
      console.log("Querying clubRequests for facultyId:", facultyId);
      // First try without orderBy to see if it's an index issue
      const q = query(
        collection(db, "clubRequests"),
        where("facultyId", "==", facultyId)
      );
      const querySnapshot = await getDocs(q);
      console.log("Query returned", querySnapshot.docs.length, "documents");
      
      // Sort in memory to avoid index requirement
      return querySnapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .sort((a, b) => {
          const aTime = a.requestedAt instanceof Date ? a.requestedAt.getTime() : 0;
          const bTime = b.requestedAt instanceof Date ? b.requestedAt.getTime() : 0;
          return bTime - aTime; // descending
        }) as ClubRequest[];
    } catch (error) {
      console.error("Error getting faculty requests:", error);
      throw error;
    }
  },

  async getStudentRequests(studentId: string): Promise<ClubRequest[]> {
    try {
      const q = query(
        collection(db, "clubRequests"),
        where("studentId", "==", studentId),
        orderBy("requestedAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ClubRequest[];
    } catch (error) {
      console.error("Error getting student requests:", error);
      throw error;
    }
  },

  async getPendingRequests(facultyId: string): Promise<ClubRequest[]> {
    try {
      console.log("Querying pending clubRequests for facultyId:", facultyId);
      const q = query(
        collection(db, "clubRequests"),
        where("facultyId", "==", facultyId),
        where("status", "==", "Pending")
      );
      const querySnapshot = await getDocs(q);
      console.log("Query returned", querySnapshot.docs.length, "pending documents");
      
      // Sort in memory to avoid index requirement
      return querySnapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .sort((a, b) => {
          const aTime = a.requestedAt instanceof Date ? a.requestedAt.getTime() : 0;
          const bTime = b.requestedAt instanceof Date ? b.requestedAt.getTime() : 0;
          return aTime - bTime; // ascending
        }) as ClubRequest[];
    } catch (error) {
      console.error("Error getting pending requests:", error);
      throw error;
    }
  },

  async approveRequest(requestId: string, clubId: string, facultyId: string) {
    try {
      // Get the request to access club details
      const reqSnap = await getDoc(doc(db, "clubRequests", requestId));
      if (!reqSnap.exists()) throw new Error("Request not found");
      const req = reqSnap.data() as ClubRequest;

      // Check if club already exists; if not, create it
      let actualClubId = clubId;
      const existingClub = await getDoc(doc(db, "clubs", clubId));
      if (!existingClub.exists()) {
        // Create the club based on the request
        const newClubId = await clubService.createClub({
          name: req.clubName,
          category: req.category,
          description: req.description,
          mission: req.mission || "",
          image: "",
          members: [req.studentId], // Add the requesting student as initial member
          leadership: { president: facultyId },
          tags: req.tags || [],
          status: "Open",
          email: req.studentEmail || "",
          memberCount: 1,
        });
        actualClubId = newClubId;
      } else {
        // Update existing club with faculty leadership
        await updateDoc(doc(db, "clubs", clubId), {
          leadership: {
            president: facultyId,
          },
          updatedAt: new Date(),
        });
      }

      // Update the club request to mark as approved
      await updateDoc(doc(db, "clubRequests", requestId), {
        status: "Approved",
        reviewedAt: new Date(),
        updatedAt: new Date(),
      });

      // Add club to faculty's managedClubs
      try {
        await updateDoc(doc(db, "faculty", facultyId), {
          managedClubs: arrayUnion(actualClubId),
          updatedAt: new Date(),
        });
      } catch (err) {
        console.warn("Could not update faculty collection managedClubs:", err);
      }

      // Also try to update users collection if faculty is stored there
      try {
        const userSnap = await getDoc(doc(db, "users", facultyId));
        if (userSnap.exists()) {
          await updateDoc(doc(db, "users", facultyId), {
            ["facultyDetails.supervisedClubs"]: arrayUnion(actualClubId),
            updatedAt: new Date(),
          } as any);
        }
      } catch (err) {
        console.warn("Could not update users collection supervisedClubs:", err);
      }
    } catch (error) {
      console.error("Error approving request:", error);
      throw error;
    }
  },

  async declineRequest(requestId: string, rejectionReason: string) {
    try {
      await updateDoc(doc(db, "clubRequests", requestId), {
        status: "Declined",
        rejectionReason,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error declining request:", error);
      throw error;
    }
  },
};

// ==================== FACULTY SERVICE ====================

export interface Faculty {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  phone?: string;
  office?: string;
  bio?: string;
  avatar?: string;
  specializations: string[];
  managedClubs: string[]; // club IDs
  createdAt: Date;
  updatedAt: Date;
}

export const facultyService = {
  async createFaculty(uid: string, facultyData: Omit<Faculty, "id" | "createdAt" | "updatedAt">) {
    try {
      await setDoc(doc(db, "faculty", uid), {
        ...facultyData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error creating faculty:", error);
      throw error;
    }
  },

  async getFaculty(uid: string): Promise<Faculty | null> {
    try {
      const docSnap = await getDoc(doc(db, "faculty", uid));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Faculty;
      }
      return null;
    } catch (error) {
      console.error("Error getting faculty:", error);
      throw error;
    }
  },

  async getAllFaculty(): Promise<Faculty[]> {
    try {
      const q = query(collection(db, "faculty"), orderBy("name", "asc"));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Faculty[];
    } catch (error) {
      console.error("Error getting all faculty:", error);
      throw error;
    }
  },

  async getFacultyByDepartment(department: string): Promise<Faculty[]> {
    try {
      const q = query(
        collection(db, "faculty"),
        where("department", "==", department),
        orderBy("name", "asc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Faculty[];
    } catch (error) {
      console.error("Error getting faculty by department:", error);
      throw error;
    }
  },

  async updateFaculty(uid: string, updates: Partial<Faculty>) {
    try {
      await updateDoc(doc(db, "faculty", uid), {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating faculty:", error);
      throw error;
    }
  },

  async deleteFaculty(uid: string) {
    try {
      await deleteDoc(doc(db, "faculty", uid));
    } catch (error) {
      console.error("Error deleting faculty:", error);
      throw error;
    }
  },
};
