# Firebase Configuration Guide

## Overview
CampusLink uses Firebase for backend services including:
- **Authentication**: Email/password authentication
- **Firestore**: NoSQL database for data storage
- **Cloud Storage**: File uploads for images and documents

## Setup Instructions

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a new project" or use an existing project
3. Enter project name: `CampusLink`
4. Enable Google Analytics (optional)
5. Click "Create project"

### Step 2: Register Web App

1. In Firebase Console, click the Web icon (`</>`)
2. App nickname: `CampusLink Web`
3. Check "Also set up Firebase Hosting for this app" (optional)
4. Click "Register app"
5. You'll see your Firebase configuration - **copy these values**

### Step 3: Enable Authentication

1. Go to **Authentication** → **Sign-in method**
2. Click **Email/Password** provider
3. Enable both:
   - ✅ Email/Password
   - ✅ Email link (passwordless sign-in) - optional
4. Click "Save"

### Step 4: Create Firestore Database

1. Go to **Firestore Database**
2. Click "Create database"
3. Choose region (e.g., `us-east1`)
4. Start in **Test mode** for development
5. Click "Create"

⚠️ **Note**: Test mode allows unrestricted access. Set up security rules before production.

### Step 5: Set Up Cloud Storage

1. Go to **Storage**
2. Click "Get Started"
3. Choose location same as Firestore
4. Start in **Test mode**
5. Click "Done"

### Step 6: Configure Environment Variables

1. Create `.env.local` file in project root (copy from `.env.example`):

```bash
VITE_FIREBASE_API_KEY=<your_api_key>
VITE_FIREBASE_AUTH_DOMAIN=<your_project>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<your_project_id>
VITE_FIREBASE_STORAGE_BUCKET=<your_project>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=<your_sender_id>
VITE_FIREBASE_APP_ID=<your_app_id>
```

Find these values in Firebase Console → Project Settings → General tab.

## Firestore Database Structure

### Collections Schema

#### `users` Collection
```
users/{uid}
├── id: string (document ID = Firebase UID)
├── name: string
├── email: string
├── studentId: string
├── university: string
├── bio: string (optional)
├── avatar: string (image URL, optional)
├── joinedClubs: string[] (array of club IDs)
├── registeredEvents: string[] (array of event IDs)
├── createdAt: timestamp
└── updatedAt: timestamp
```

#### `clubs` Collection
```
clubs/{clubId}
├── id: string (document ID)
├── name: string
├── category: string (Technology, Arts, Sports, Academic, Service)
├── description: string
├── mission: string (optional)
├── image: string (image URL, optional)
├── members: string[] (array of user IDs)
├── leadership: object
│   ├── president: string (user ID)
│   ├── vicePresident: string (optional)
│   ├── treasurer: string (optional)
│   └── eventCoordinator: string (optional)
├── tags: string[]
├── status: string (Open | Closed)
├── website: string (optional)
├── email: string
├── socialLinks: object (optional)
│   ├── instagram: string
│   ├── twitter: string
│   └── facebook: string
├── memberCount: number
├── createdAt: timestamp
└── updatedAt: timestamp
```

#### `events` Collection
```
events/{eventId}
├── id: string (document ID)
├── name: string
├── clubId: string (reference to clubs collection)
├── description: string
├── date: timestamp
├── startTime: string (HH:MM format)
├── endTime: string (HH:MM format)
├── location: string
├── attendees: string[] (array of user IDs)
├── attendeeCount: number
├── category: string
├── image: string (image URL, optional)
├── isFeatured: boolean
├── createdAt: timestamp
└── updatedAt: timestamp
```

#### `applications` Collection
```
applications/{appId}
├── id: string (document ID)
├── clubId: string (reference to clubs collection)
├── userId: string (reference to users collection)
├── applicantName: string
├── applicantEmail: string
├── studentId: string
├── status: string (Submitted | Shortlisted | Interview | Accepted | Rejected)
├── priorityScore: number (0-100)
├── submissionDate: timestamp
└── updatedAt: timestamp
```

#### `analytics` Collection
```
analytics/{analyticsId}
├── id: string (document ID)
├── clubId: string (reference to clubs collection)
├── membersCount: number
├── eventsHosted: number
├── attendanceRate: number (0-100%)
├── conversionRate: number (0-100%)
└── date: timestamp
```

## Security Rules (Firestore)

### Development Rules (⚠️ Test Mode Only)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow all reads and writes for development
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

### Production Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own documents
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }

    // Anyone can read clubs
    match /clubs/{clubId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if isClubLeader(clubId);
    }

    // Anyone can read events
    match /events/{eventId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if isEventOwner(eventId);
    }

    // Users can submit applications
    match /applications/{appId} {
      allow read: if request.auth.uid == resource.data.userId 
                  || isClubLeader(resource.data.clubId);
      allow create: if request.auth != null;
      allow update: if isClubLeader(resource.data.clubId);
    }

    // Analytics read only for club leaders
    match /analytics/{analyticsId} {
      allow read: if isClubLeader(resource.data.clubId);
      allow write: if request.auth != null;
    }

    // Helper functions
    function isClubLeader(clubId) {
      let club = get(/databases/$(database)/documents/clubs/$(clubId));
      return club.data.leadership.president == request.auth.uid
          || club.data.leadership.vicePresident == request.auth.uid
          || club.data.leadership.treasurer == request.auth.uid;
    }

    function isEventOwner(eventId) {
      let event = get(/databases/$(database)/documents/events/$(eventId));
      let club = get(/databases/$(database)/documents/clubs/$(event.data.clubId));
      return club.data.leadership.president == request.auth.uid;
    }
  }
}
```

## API Services

### User Service
- `createUser(uid, userData)` - Create new user
- `getUser(uid)` - Get user by ID
- `updateUser(uid, updates)` - Update user
- `getUserByEmail(email)` - Search user by email

### Club Service
- `createClub(clubData)` - Create new club
- `getClub(clubId)` - Get club details
- `getAllClubs()` - List all clubs
- `getClubsByCategory(category)` - Filter by category
- `updateClub(clubId, updates)` - Update club
- `joinClub(clubId, userId)` - Join club
- `leaveClub(clubId, userId)` - Leave club

### Event Service
- `createEvent(eventData)` - Create new event
- `getEvent(eventId)` - Get event details
- `getUpcomingEvents()` - List upcoming events
- `getEventsByClub(clubId)` - Get club events
- `updateEvent(eventId, updates)` - Update event
- `registerForEvent(eventId, userId)` - Register attendance
- `unregisterFromEvent(eventId, userId)` - Unregister

### Application Service
- `submitApplication(appData)` - Submit application
- `getApplication(appId)` - Get application
- `getClubApplications(clubId)` - Get club applications
- `updateApplicationStatus(appId, status)` - Update status

### Analytics Service
- `recordAnalytics(analyticsData)` - Record metrics
- `getClubAnalytics(clubId)` - Get club analytics

## Installation

After configuration, install Firebase packages:

```bash
npm install firebase
```

## Next Steps

1. ✅ Configure Firebase config file with environment variables
2. ✅ Install Firebase packages
3. ✅ Wrap App.tsx with `<AuthProvider>`
4. ✅ Update pages to use auth and Firestore services
5. ✅ Set up security rules for production
6. ✅ Test authentication and data operations

## Useful Links

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Best Practices](https://firebase.google.com/docs/firestore/best-practices)
- [Firebase Security Rules](https://firebase.google.com/docs/firestore/security/start)
- [Firebase Console](https://console.firebase.google.com/)
