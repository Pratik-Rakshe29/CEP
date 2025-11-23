# Firebase Console Setup - Detailed Actions Summary

## 📍 All Console Actions in Order

### ACTION 1️⃣: Open Firebase
**URL**: `https://console.firebase.google.com/`

**What You'll See**:
- Firebase logo top-left
- "Get Started" section
- "Your Projects" (empty for first time)

**Click**: `+ Create a project`

---

### ACTION 2️⃣: Create Project
**Dialog**: "Create a project"

| Field | Value |
|-------|-------|
| Project name | `CampusLink` |
| Project ID | `campuslink-xxxxx` (auto-generated) |
| Default GCP resource location | (auto) |

**Click**: `Continue`

---

### ACTION 3️⃣: Google Analytics
**Screen**: "Google Analytics setup"

**Choose**: 
- ○ Enable Google Analytics
- ◉ **Disable Google Analytics** ← Select this

**Click**: `Create project`

⏳ **Wait 1-2 minutes**

---

### ACTION 4️⃣: Continue to Project
**After creation completes**

**Click**: `Continue`

---

### ACTION 5️⃣: Register Web App
**Screen**: "Get started by adding Firebase to your app"

**Icons shown**: 🍎 iOS | 🤖 Android | 🌐 Web

**Click**: Web icon `</>`

---

### ACTION 6️⃣: Configure Web App
**Dialog**: "Add Firebase to your web app"

| Field | Value |
|-------|-------|
| App nickname | `CampusLink Web` |
| Firebase Hosting | ☑ Check (optional) |

**Click**: `Register app`

---

### ACTION 7️⃣: SAVE YOUR CONFIG! 🔴
**Screen**: "Your Firebase config (for web apps)"

**COPY** this entire block:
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

**IMPORTANT**: Save in text file - you'll need these 6 values!

**Click**: `Continue to console`

---

### ACTION 8️⃣: Enable Authentication
**Sidebar**: Build → `Authentication`

**Click**: `Get started`

**Screen**: "Sign-in method"

**Find**: "Email/Password" row

**Click**: On the row to expand it

**Toggle**: Enable switch to **ON** (blue)

**Optional Fields**:
- ☐ Email link (passwordless) - leave OFF
- ☐ User enumeration protection - can check

**Click**: `Save`

**Confirmation**: "Email/Password provider is now enabled"

---

### ACTION 9️⃣: Create Firestore Database
**Sidebar**: Build → `Firestore Database`

**Click**: `Create database`

**Dialog**: "Create Cloud Firestore database"

**Choose Location**:
| Region | Best For |
|--------|----------|
| us-east1 | USA users (recommended) |
| europe-west1 | Europe users |
| asia-southeast1 | Asia-Pacific users |

**Select**: `us-east1` (or closest to your location)

**Click**: `Next`

**Dialog**: "Secure your data"

**Choose**:
- ⭕ Production mode
- ◉ **Test mode** ← Select this

**Warning Message**: "Test mode opens your database to anyone"
- This is OK for development
- You'll change it before production

**Click**: `Create`

⏳ **Wait 1-2 minutes for database creation**

---

### ACTION 🔟: Create Cloud Storage
**Sidebar**: Build → `Storage`

**Click**: `Get started`

**Dialog**: "Cloud Storage"

**Choose Location**: (MUST be same as Firestore!)
```
us-east1  ← If you chose this for Firestore
```

**Click**: `Next`

**Dialog**: "Secure your files"

**Choose**:
- ⭕ Production rules
- ◉ **Test mode** ← Select this

**Click**: `Create`

⏳ **Wait 1-2 minutes**

---

### ACTION 1️⃣1️⃣: Get Project Settings
**Top-Left Corner**: Click settings icon ⚙️ next to "CampusLink"

**Menu appears** → Click: `Project settings`

**Tab**: Make sure you're on "General"

**Info you'll see**:
```
Project name: CampusLink
Project ID: campuslink-xxxxx
Project number: 1234567890
```

**Scroll down** to find "Your apps" section

**Your web app**: "CampusLink Web"

**Firebase SDK snippet**:
```
[CDN] [NPM] [Config]
```

**Click**: `Config` tab (if not already showing)

**You'll see**: Your config again (same as Action 7)

---

### ACTION 1️⃣2️⃣: Firestore Security Rules
**Sidebar**: Build → `Firestore Database`

**Tab**: `Rules` (top of page)

**Current content**: Shows test mode rules (very permissive)

**Replace** entire content with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow reads and writes if user is authenticated
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Click**: `Publish`

**Confirmation**: "Rules updated successfully"

---

### ACTION 1️⃣3️⃣: Storage Security Rules
**Sidebar**: Build → `Storage`

**Tab**: `Rules`

**Current content**: Test mode rules

**Replace** entire content with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow authenticated users to upload/read
    match /uploads/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Click**: `Publish`

**Confirmation**: "Rules updated successfully"

---

## 📝 Create Environment File

**Location**: Project root directory

**File name**: `.env.local` (note the dot at start!)

**Content**: (Use values from Action 7 / 11)

```bash
VITE_FIREBASE_API_KEY=AIzaSyD1234567890abcdefghijklmnop
VITE_FIREBASE_AUTH_DOMAIN=campuslink-xxxxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=campuslink-xxxxx
VITE_FIREBASE_STORAGE_BUCKET=campuslink-xxxxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcd1234efgh5678
```

---

## 🚫 Important: Add to .gitignore

**File**: `.gitignore` in project root

**Add this line** (if not already there):
```
.env.local
.env.*.local
```

**Why**: Protects your Firebase credentials from being exposed on GitHub

---

## ✅ Verification Steps

After completing all 13 actions:

### Check 1: Authentication Enabled
- **Path**: Authentication tab
- **Look for**: "Email/Password" with blue toggle
- **Expected**: Enabled ✅

### Check 2: Firestore Database Active
- **Path**: Firestore Database → Data tab
- **Look for**: "Collections" section
- **Expected**: Empty but ready (no error messages) ✅

### Check 3: Cloud Storage Active
- **Path**: Storage tab
- **Look for**: "Files" section
- **Expected**: Empty but ready (no error messages) ✅

### Check 4: Environment Variables Set
- **File**: `.env.local`
- **Has**: All 6 Firebase values
- **Expected**: No ${...} placeholders ✅

### Check 5: .gitignore Updated
- **File**: `.gitignore`
- **Contains**: `.env.local`
- **Expected**: Yes ✅

---

## 🎯 Quick Reference: Your Firebase Credentials

After following all steps, you should have:

```
PROJECT INFO:
├── Project Name: CampusLink
├── Project ID: campuslink-xxxxx
└── Project Number: 1234567890

CREDENTIALS (from config):
├── API Key: AIzaSy...
├── Auth Domain: campuslink-xxxxx.firebaseapp.com
├── Project ID: campuslink-xxxxx
├── Storage Bucket: campuslink-xxxxx.appspot.com
├── Messaging Sender ID: 1234567890
└── App ID: 1:1234567890:web:abcd...

SERVICES ENABLED:
├── Authentication ✅ (Email/Password)
├── Firestore Database ✅ (Test Mode)
├── Cloud Storage ✅ (Test Mode)
└── Security Rules ✅ (Published)

ENVIRONMENT FILE:
└── .env.local ✅ (Created with all 6 values)
```

---

## 🚀 After Firebase Console Setup

Once you've completed all 13 actions:

1. **Next Step**: Install Firebase packages
   ```bash
   npm install firebase
   ```

2. **Then**: Restart dev server
   ```bash
   npm run dev
   ```

3. **Test**: Go to `/auth` page and try signup

4. **Verify**: Check Firebase Console for new user

---

## 🆘 Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| "Cannot find module firebase" | Packages not installed | Run `npm install firebase` |
| "No Firebase credentials" | .env.local not created | Create .env.local with your config |
| "projectId is undefined" | Wrong variable names | Check VITE_ prefix in .env.local |
| "Test mode expires" | Firebase auto-cleanup | Update security rules before expiry |
| "Permission denied" | Security rules too strict | Check Firestore rules allow reads |
| "Can't find my credentials" | Forgot to copy | Go to Project Settings → Config tab |

---

## 📚 Reference Links

**After creating project, bookmark these:**

| Link | Purpose |
|------|---------|
| `console.firebase.google.com/project/campuslink-xxxxx/overview` | Dashboard |
| `console.firebase.google.com/project/campuslink-xxxxx/authentication/users` | Users |
| `console.firebase.google.com/project/campuslink-xxxxx/firestore/data` | Database |
| `console.firebase.google.com/project/campuslink-xxxxx/storage/files` | Storage |
| `console.firebase.google.com/project/campuslink-xxxxx/settings/general` | Settings |

(Replace `campuslink-xxxxx` with your actual Project ID)

---

## 💾 Backup Your Credentials

**Important**: Save your config somewhere safe:

1. Copy your Firebase config JSON
2. Save to private notes/1Password/LastPass
3. Share securely with team (NEVER in email or GitHub)
4. Never commit to version control

---

**Ready? Start from Action 1 - Good luck! 🎉**
