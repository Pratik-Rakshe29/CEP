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
} from "firebase/firestore";
import { db } from "./firebase";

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
      const q = query(collection(db, "clubs"), orderBy("memberCount", "desc"));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Club[];
    } catch (error) {
      console.error("Error getting all clubs:", error);
      throw error;
    }
  },

  async getClubsByCategory(category: string): Promise<Club[]> {
    try {
      const q = query(
        collection(db, "clubs"),
        where("category", "==", category),
        orderBy("memberCount", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Club[];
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
      const q = query(
        collection(db, "clubRequests"),
        where("facultyId", "==", facultyId),
        orderBy("requestedAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ClubRequest[];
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
      const q = query(
        collection(db, "clubRequests"),
        where("facultyId", "==", facultyId),
        where("status", "==", "Pending"),
        orderBy("requestedAt", "asc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ClubRequest[];
    } catch (error) {
      console.error("Error getting pending requests:", error);
      throw error;
    }
  },

  async approveRequest(requestId: string, clubId: string, facultyId: string) {
    try {
      await updateDoc(doc(db, "clubRequests", requestId), {
        status: "Approved",
        reviewedAt: new Date(),
        updatedAt: new Date(),
      });

      // Update club with faculty assignment
      await updateDoc(doc(db, "clubs", clubId), {
        leadership: {
          president: facultyId,
        },
        updatedAt: new Date(),
      });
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
