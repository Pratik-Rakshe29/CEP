import { db } from "@/config/firebase";
import { collection, getDocs, getCountFromServer } from "firebase/firestore";

/**
 * Debug utility to check Firestore data
 * Call these functions from browser console to diagnose data issues
 */

export const firebaseDebug = {
  /**
   * Check how many clubs exist in Firestore
   * Usage: firebaseDebug.checkClubCount()
   */
  async checkClubCount() {
    try {
      const coll = collection(db, "clubs");
      const snapshot = await getCountFromServer(coll);
      console.log(`Total clubs in Firestore: ${snapshot.data().count}`);
      return snapshot.data().count;
    } catch (error) {
      console.error("Error checking club count:", error);
    }
  },

  /**
   * Get all clubs and log them
   * Usage: firebaseDebug.getAllClubsDebug()
   */
  async getAllClubsDebug() {
    try {
      const snapshot = await getDocs(collection(db, "clubs"));
      console.log(`Found ${snapshot.docs.length} clubs:`);
      snapshot.docs.forEach((doc) => {
        console.log(doc.id, doc.data());
      });
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error("Error fetching clubs:", error);
    }
  },

  /**
   * Check Firebase connection
   * Usage: firebaseDebug.testConnection()
   */
  async testConnection() {
    try {
      const snapshot = await getDocs(collection(db, "clubs"));
      console.log("✅ Firebase connection working!");
      console.log(`Firestore is reachable. Total clubs: ${snapshot.docs.length}`);
      return true;
    } catch (error) {
      console.error("❌ Firebase connection error:", error);
      return false;
    }
  },

  /**
   * Create a sample club for testing
   * Usage: firebaseDebug.createSampleClub()
   */
  createSampleClub() {
    console.log(
      "To create a sample club, run this in browser console after importing firebaseService:"
    );
    console.log(`
    import { clubService } from '@/config/firestore';
    
    clubService.createClub({
      name: "Sample Test Club",
      category: "Academic",
      description: "This is a test club created for debugging",
      mission: "To test club functionality",
      image: "📚",
      members: [],
      leadership: { president: "test-user-id" },
      tags: ["test", "sample"],
      status: "Open",
      email: "test@example.com",
      memberCount: 0
    }).then(id => console.log("Club created with ID:", id));
    `);
  },
};

// Export for use in browser console
if (typeof window !== "undefined") {
  (window as any).firebaseDebug = firebaseDebug;
}
