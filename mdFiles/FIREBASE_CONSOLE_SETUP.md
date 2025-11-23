# Firebase Console Setup - Complete Step-by-Step Guide

## 🎯 Part 1: Create Firebase Project

### Step 1.1: Go to Firebase Console
1. Open browser and go to **[console.firebase.google.com](https://console.firebase.google.com/)**
2. Sign in with your Google account (create one if needed)
3. You'll see Firebase Console dashboard

### Step 1.2: Create New Project
1. Click **"Create a project"** (or "Add project" button)
2. Enter Project Name: **`CampusLink`**
3. Click **"Continue"**
4. ⚠️ Google Analytics screen appears:
   - Toggle: **OFF** (we'll enable it later if needed)
5. Click **"Create project"**
6. ⏳ Wait 1-2 minutes for project creation
7. Click **"Continue"** when ready

---

## 🎯 Part 2: Register Web Application

### Step 2.1: Add Web App
1. On project overview page, look for icons: Android, iOS, Web
2. Click the **Web icon** `</>`
3. App nickname: **`CampusLink Web`**
4. ✅ Check **"Also set up Firebase Hosting for this app"** (optional, but useful)
5. Click **"Register app"**

### Step 2.2: Copy Firebase Configuration
You'll see code like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyD...",
  authDomain: "campuslink-xxxxx.firebaseapp.com",
  projectId: "campuslink-xxxxx",
  storageBucket: "campuslink-xxxxx.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcd1234efgh5678"
};
```

**Copy these 6 values** → you'll need them later!

### Step 2.3: Complete Setup
1. Click **"Continue to console"**
2. You're now in the Firebase Console

---

## 🎯 Part 3: Enable Authentication

### Step 3.1: Go to Authentication
1. In left sidebar, find **"Build"** section
2. Click **"Authentication"**
3. Click **"Get started"** or **"Sign-in method"** tab

### Step 3.2: Enable Email/Password
1. Under "Sign-in providers", click **"Email/Password"**
2. Toggle **"Enable"** button (turn it ON)
3. Two options appear:
   - ✅ **Email/Password** - Check this
   - ☐ **Email link (passwordless sign-in)** - Leave unchecked (optional)
4. Click **"Save"**
5. You'll see confirmation: "Email/Password provider enabled"

### Step 3.3: Optional - Enable Google Sign-in
1. In "Sign-in providers", click **"Google"**
2. Toggle **"Enable"** 
3. Enter Project name: **`CampusLink`**
4. Enter Project support email: (your email)
5. Click **"Save"**

### Step 3.4: View Users Tab
1. Click **"Users"** tab
2. Currently empty (users appear here after signup)
3. You can manage users from here later

---

## 🎯 Part 4: Create Firestore Database

### Step 4.1: Go to Firestore
1. In left sidebar under **"Build"**, click **"Firestore Database"**
2. Click **"Create database"** button

### Step 4.2: Database Configuration
1. **Location**: Choose region closest to you:
   - USA: `us-east1` (recommended for most)
   - Europe: `europe-west1`
   - Asia: `asia-southeast1`
   - Click your region
2. Click **"Next"**

### Step 4.3: Security Rules
1. Two options appear:
   - **Production mode** - Recommended (secure, restricted access)
   - **Test mode** - For development (anyone can read/write)
2. **Select "Test mode"** for development
3. ⚠️ Warning: "Test mode opens your database to anyone"
   - This is fine for development
   - We'll secure it before production
4. Click **"Create"**
5. ⏳ Wait 1-2 minutes for creation

### Step 4.4: Verify Firestore Created
1. You'll see "Collections" section (currently empty)
2. There are two tabs:
   - **Data** tab (create collections here)
   - **Rules** tab (security rules)
3. Firestore is now ready!

---

## 🎯 Part 5: Set Up Cloud Storage

### Step 5.1: Go to Storage
1. In left sidebar under **"Build"**, click **"Storage"**
2. Click **"Get started"** button

### Step 5.2: Storage Configuration
1. **Location**: Select same region as Firestore (important!)
   - Example: `us-east1`
2. Click **"Next"**

### Step 5.3: Security Rules
1. Two options:
   - **Production rules** - Restricted access
   - **Test mode** - Open access
2. **Select "Test mode"** for development
3. Click **"Create"**
4. ⏳ Wait for Storage to initialize

### Step 5.4: Verify Storage
1. You'll see "Files" section (empty)
2. You can upload files here later for testing
3. Storage is now ready!

---

## 🎯 Part 6: Get Project Settings & Credentials

### Step 6.1: Go to Project Settings
1. In **top-left corner**, click **"Project Settings"** (gear icon)
2. Or go to: **"Settings"** → **"Project settings"**

### Step 6.2: Find Your Credentials
On **"General"** tab, scroll down to find:

```
Project Name: CampusLink
Project ID: campuslink-xxxxx
Project Number: 1234567890
```

And "Firebase SDK snippet" section with config values

### Step 6.3: Copy Configuration
Look for this code block (same as Step 2.2):
```javascript
{
  apiKey: "AIzaSyD...",
  authDomain: "campuslink-xxxxx.firebaseapp.com",
  projectId: "campuslink-xxxxx",
  storageBucket: "campuslink-xxxxx.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcd1234efgh5678"
}
```

**Save these values!** ⬅️ You need them for `.env.local`

---

## 🎯 Part 7: Create Collections (Optional - For Testing)

### Step 7.1: Create First Collection
1. Go to **"Firestore Database"** → **"Data"** tab
2. Click **"Create collection"** button
3. Collection ID: **`users`**
4. Click **"Next"**

### Step 7.2: Add Sample Document
1. Document ID: **`test-user-001`** (or "Auto ID")
2. Add fields:
   - Field 1: `name` | String | `John Doe`
   - Field 2: `email` | String | `john@example.com`
   - Field 3: `studentId` | String | `STU001`
3. Click **"Save"**

### Step 7.3: Create Other Collections
Repeat the process for:
- **clubs** collection
- **events** collection
- **applications** collection
- **analytics** collection

(You can do this manually or let the app create them automatically)

---

## 🎯 Part 8: Set Up Security Rules (Important!)

### Step 8.1: Go to Firestore Rules
1. **"Firestore Database"** → **"Rules"** tab
2. You'll see current rules (test mode = open access)

### Step 8.2: Replace with Development Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow reads and writes if authenticated
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Step 8.3: Publish Rules
1. Click **"Publish"** button
2. Rules are now live

---

## 🎯 Part 9: Set Up Storage Security Rules

### Step 9.1: Go to Storage Rules
1. **"Storage"** → **"Rules"** tab

### Step 9.2: Replace with Development Rules
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow authenticated users to upload
    match /uploads/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Step 9.3: Publish
1. Click **"Publish"** button

---

## 🎯 Part 10: Create Environment Variables

### Step 10.1: Copy Your Credentials
From Project Settings (Part 6), you should have:
```
apiKey: AIzaSyD...
authDomain: campuslink-xxxxx.firebaseapp.com
projectId: campuslink-xxxxx
storageBucket: campuslink-xxxxx.appspot.com
messagingSenderId: 1234567890
appId: 1:1234567890:web:abcd1234efgh5678
```

### Step 10.2: Create `.env.local` File
In your project root, create file: `.env.local`

```bash
VITE_FIREBASE_API_KEY=AIzaSyD...
VITE_FIREBASE_AUTH_DOMAIN=campuslink-xxxxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=campuslink-xxxxx
VITE_FIREBASE_STORAGE_BUCKET=campuslink-xxxxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcd1234efgh5678
```

⚠️ **Important**: Add `.env.local` to `.gitignore` (don't commit secrets!)

---

## 🎯 Part 11: Test Connection (After Installing Packages)

### Step 11.1: Try Login
1. Run: `npm run dev`
2. Go to `/auth` page
3. Try signing up with:
   - Email: `test@example.com`
   - Password: `Test123!`
   - Name: `Test User`
   - Student ID: `STU001`

### Step 11.2: Check Firebase Console
1. Go to Firebase Console
2. **"Authentication"** → **"Users"** tab
3. You should see your test user created!

### Step 11.3: Check Firestore
1. **"Firestore Database"** → **"Data"** tab
2. Look in **"users"** collection
3. You should see your test user document!

---

## 📊 Summary Checklist

- [ ] Created Firebase project "CampusLink"
- [ ] Registered web app
- [ ] Enabled Email/Password authentication
- [ ] Created Firestore database (Test mode)
- [ ] Created Cloud Storage (Test mode)
- [ ] Copied Firebase config values
- [ ] Set Firestore security rules
- [ ] Set Storage security rules
- [ ] Created `.env.local` with credentials
- [ ] Added `.env.local` to `.gitignore`
- [ ] Tested authentication (after npm install)

---

## 🔗 Useful Firebase Console Links

After creating project, you can access:

- **Firebase Dashboard**: `https://console.firebase.google.com/project/campuslink-xxxxx/overview`
- **Authentication Users**: `https://console.firebase.google.com/project/campuslink-xxxxx/authentication/users`
- **Firestore Database**: `https://console.firebase.google.com/project/campuslink-xxxxx/firestore/data`
- **Cloud Storage**: `https://console.firebase.google.com/project/campuslink-xxxxx/storage/files`
- **Project Settings**: `https://console.firebase.google.com/project/campuslink-xxxxx/settings/general`

---

## ⚠️ Security Notes

**Development (Test Mode):**
- Anyone can read/write without authentication
- Great for testing and development
- ❌ Never use in production

**Production (Before Deploying):**
1. Switch to Production mode
2. Implement proper security rules
3. Enable only necessary features
4. Set up backup rules
5. Enable audit logging

---

## 🆘 Troubleshooting

| Problem | Solution |
|---------|----------|
| Can't find Firebase Console | Clear browser cache, try incognito mode |
| Authentication not working | Check `.env.local` has correct credentials |
| Can't create collections | Ensure Firestore database is created |
| Permission denied errors | Check security rules are published |
| Environment variables not loading | Restart dev server (`npm run dev`) |

---

## 📝 Notes for Team

- Keep `.env.local` **PRIVATE** - never commit it
- Share Firebase config values **securely** only with team
- In production, use separate Firebase projects for staging/prod
- Monitor usage in Firebase Console to avoid unexpected bills
- Set up billing alerts in Google Cloud Console

---

Done! Your Firebase project is ready. Proceed to install packages when ready.
