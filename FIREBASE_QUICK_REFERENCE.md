# Firebase Setup - Quick Reference Card

Print this or keep it open while setting up Firebase!

---

## 🔗 URLs You'll Visit

```
START HERE:
https://console.firebase.google.com/

AFTER PROJECT CREATED:
https://console.firebase.google.com/project/YOUR-PROJECT-ID/overview
```

---

## 🎯 13 Actions in 2 Minutes

```
1. Go to https://console.firebase.google.com/ → Sign in
2. Click "Create a project"
3. Name: "CampusLink" → Continue
4. Skip Google Analytics → Create project
5. Click Web icon </> → Register app
6. App name: "CampusLink Web" → Register
7. 🔴 COPY YOUR CONFIG (6 values) → Continue
8. Authentication → Enable Email/Password
9. Firestore → Create Database → Test Mode → Location: us-east1
10. Storage → Get started → Test Mode → Location: us-east1
11. Set Firestore Rules → Copy & Publish
12. Set Storage Rules → Copy & Publish
13. Done! Create .env.local with your 6 values
```

---

## 💾 The 6 Values You Need

From your Firebase config (Step 7):

```
1. apiKey
2. authDomain
3. projectId
4. storageBucket
5. messagingSenderId
6. appId
```

**Create `.env.local`:**
```bash
VITE_FIREBASE_API_KEY=value1
VITE_FIREBASE_AUTH_DOMAIN=value2
VITE_FIREBASE_PROJECT_ID=value3
VITE_FIREBASE_STORAGE_BUCKET=value4
VITE_FIREBASE_MESSAGING_SENDER_ID=value5
VITE_FIREBASE_APP_ID=value6
```

---

## 🔓 Security Rules to Copy-Paste

### Firestore Rules (Firestore → Rules tab):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Storage Rules (Storage → Rules tab):
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /uploads/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## ✅ After Firebase Console Setup

```bash
# 1. Install Firebase
npm install firebase

# 2. Restart dev server
npm run dev

# 3. Test signup at http://localhost:8080/auth

# 4. Check Firebase Console for new user:
#    Authentication → Users tab
```

---

## 🗂️ Collections Schema

```
USERS:
  ├─ name
  ├─ email
  ├─ studentId
  ├─ joinedClubs []
  ├─ registeredEvents []
  └─ createdAt

CLUBS:
  ├─ name
  ├─ category
  ├─ members []
  ├─ leadership {}
  └─ memberCount

EVENTS:
  ├─ name
  ├─ clubId
  ├─ date
  ├─ attendees []
  └─ location

APPLICATIONS:
  ├─ clubId
  ├─ userId
  ├─ status
  └─ submissionDate

ANALYTICS:
  ├─ clubId
  ├─ membersCount
  └─ date
```

---

## 🚨 DON'T FORGET

```
❌ NEVER commit .env.local to Git
✅ Add to .gitignore:
   .env.local
   .env.*.local

❌ DON'T share credentials via email
✅ Use password manager (1Password, LastPass, etc)

❌ DON'T keep only one copy
✅ Backup your config values somewhere safe

❌ DON'T use Production Mode yet
✅ Use Test Mode for development first
```

---

## 🎯 Click Locations Cheat Sheet

| Task | Location |
|------|----------|
| Create Project | console.firebase.google.com → "Create a project" |
| Register App | Top of overview → Web icon </> |
| Get Config | Project Settings (⚙️) → General → SDK snippet |
| Enable Auth | Left sidebar → Build → Authentication → Get started |
| Create Firestore | Left sidebar → Build → Firestore Database → Create database |
| Create Storage | Left sidebar → Build → Storage → Get started |
| Set Rules | Firestore/Storage → Rules tab → Edit → Publish |
| View Users | Authentication → Users tab |
| View Database | Firestore → Data tab |

---

## 📞 Common Errors & Fixes

| Error | Fix |
|-------|-----|
| "Cannot find module 'firebase'" | `npm install firebase` |
| "projectId undefined" | Check .env.local has all 6 values |
| "Permission denied" | Check Firestore/Storage rules are published |
| "Test mode expires" | Update security rules (will be done later) |
| Blank page on /auth | Restart: `npm run dev` |
| Firebase not initializing | Verify .env.local format (no ${}) |

---

## 📱 Mobile Tips

If using phone to follow guide:

1. **Keep guide open**: Use split screen if possible
2. **Copy carefully**: Triple-check credentials
3. **Screenshot**: Take photos of your config for backup
4. **Backup**: Store config in phone's notes app
5. **Be patient**: Firebase creation takes 1-2 minutes

---

## ⏱️ Timing Breakdown

```
Create Project: 2-3 min (mostly waiting)
Setup Auth: 2 min
Setup Firestore: 3 min (mostly waiting)
Setup Storage: 2 min
Set Rules: 2 min
Create .env.local: 2 min
─────────────────
TOTAL: ~15-20 min
```

---

## 🎓 Learning Order

**Choose one:**

```
BEGINNER:
1. FIREBASE_CONSOLE_VISUAL_GUIDE.md (see images)
2. FIREBASE_ACTIONS_CHECKLIST.md (follow steps)
3. Come back here if stuck

INTERMEDIATE:
1. FIREBASE_ACTIONS_CHECKLIST.md (do steps)
2. FIREBASE_CONSOLE_SETUP.md (understand more)
3. Reference this card

ADVANCED:
1. FIREBASE_CONSOLE_SETUP.md (review)
2. FIREBASE_SETUP.md (code details)
3. Reference this card
```

---

## ✨ Success Checklist

- [ ] Firebase project created
- [ ] Web app registered
- [ ] Email/Password auth enabled
- [ ] Firestore database created
- [ ] Cloud Storage created
- [ ] Security rules published
- [ ] .env.local created (6 values)
- [ ] .env.local added to .gitignore
- [ ] npm install firebase done
- [ ] npm run dev works
- [ ] Can signup at /auth
- [ ] New user in Firebase Console

**All checked? You're done! 🎉**

---

## 📚 Find Full Guides

**File** | **Best For**
--------|------------
FIREBASE_ACTIONS_CHECKLIST.md | Step-by-step
FIREBASE_CONSOLE_VISUAL_GUIDE.md | Visual learners
FIREBASE_CONSOLE_SETUP.md | Understanding
FIREBASE_SETUP.md | Code reference
FIREBASE_GUIDE_INDEX.md | Overview

---

## 🆘 Still Stuck?

1. **Reread step 1-3** of relevant guide
2. **Check checklist** against what you did
3. **Look at troubleshooting** section
4. **Restart from** "Create a project"
5. **Use a different guide** format

Remember: **Slow and careful beats fast and broken!** 🐢

---

**Ready? Open your browser and start at Step 1! Good luck! 💪**
