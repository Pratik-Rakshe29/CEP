# Firebase Configuration & Deployment Guide

This guide explains how to deploy the Firestore security rules, indexes, and storage rules to your Firebase project.

## Prerequisites

1. **Firebase CLI** installed:
   ```powershell
   npm install -g firebase-tools
   ```

2. **Firebase project created** at https://console.firebase.google.com

3. **Local authentication** with Firebase:
   ```powershell
   firebase login
   ```

## Files Included

- **`firestore.rules`** - Firestore security rules for read/write permissions
- **`firestore.indexes.json`** - Composite indexes for optimized queries
- **`storage.rules`** - Cloud Storage security rules for file uploads
- **`firebase.json`** - Firebase configuration file

## Deployment Steps

### Step 1: Configure Firebase Project

```powershell
firebase init
```

When prompted:
- Select "Firestore" and "Storage"
- Choose your existing Firebase project
- Use the existing `firebase.json` (don't overwrite)

### Step 2: Deploy Firestore Rules

```powershell
firebase deploy --only firestore:rules
```

This deploys the security rules that control:
- ✅ Students can view club details
- ✅ Club leaders can create/update events
- ✅ Faculty can approve club requests
- ✅ Members can join clubs
- ✅ Admin can manage everything

### Step 3: Deploy Firestore Indexes

```powershell
firebase deploy --only firestore:indexes
```

This creates the composite indexes needed for:
- Faculty pending requests queries
- Club request filtering by status
- Event date queries
- Member application filtering

### Step 4: Deploy Storage Rules

```powershell
firebase deploy --only storage
```

This enables:
- Profile picture uploads
- Club image uploads
- Event image uploads

### Step 5: Deploy Everything at Once

To deploy all configurations:

```powershell
firebase deploy
```

## Security Rules Overview

### Club Details Access (Relevant to Your Request)

**Who can READ club details:**
- ✅ All authenticated users (students, faculty, admin)
- Policy: `allow read: if isSignedIn();`

**Who can CREATE clubs:**
- ✅ Students only
- ✅ Must set themselves as club president
- Policy: Club creator becomes `leadership.president`

**Who can UPDATE clubs:**
- ✅ Only the club president/leader
- Policy: Checked via `isClubLeader()` helper

**Who can DELETE clubs:**
- ✅ Admin only

### Event Creation Access

**Who can CREATE events:**
- ✅ Club leaders for their club
- Policy: `allow create: if isClubLeader(request.resource.data.clubId);`

**Who can UPDATE events:**
- ✅ Club leader of that event's club
- Policy: Only the club that owns the event can modify it

**Who can DELETE events:**
- ✅ Club leader or admin

### Club Request Approval (Community Approvals)

**Who can READ requests:**
- ✅ Student (their own request)
- ✅ Faculty (requests assigned to them)
- ✅ Admin (all requests)

**Who can UPDATE requests:**
- ✅ Faculty (to approve/decline)
- ✅ Admin

## Firestore Indexes Created

The following composite indexes are created for performance:

1. **Club Requests by Faculty + Status + Date**
   - Used for: Faculty dashboard pending requests
   - Query: `where("facultyId") and where("status") orderBy("requestedAt")`

2. **Club Requests by Faculty + Date**
   - Used for: Getting all faculty requests
   - Query: `where("facultyId") orderBy("requestedAt")`

3. **Community Requests by Faculty + Status + Date**
   - Used for: Community approvals filtering
   - Query: `where("facultyId") and where("status") orderBy("createdAt")`

4. **Events by Club + Date**
   - Used for: Club events and upcoming events
   - Query: `where("clubId") orderBy("date")`

5. **Member Applications by Club + Status + Date**
   - Used for: Member application review
   - Query: `where("clubId") and where("status") orderBy("appliedAt")`

## Storage Rules Overview

**Profile Pictures:**
- Max 5MB
- Images only (.jpg, .png, .gif, etc.)
- Readable by all users
- Users can only write to their own folder

**Club & Event Images:**
- Max 10MB
- Images only
- Readable by all users
- Club leaders can upload

## Troubleshooting

### "Permission denied" when loading club details

**Check:**
1. User is authenticated (logged in)
2. Firestore rules deployed successfully
3. Check Firebase Console → Firestore → Rules tab

### "Failed to get documents" error

**Likely Causes:**
1. Missing Firestore index (deploy indexes again)
2. Firebase not initialized properly
3. Env vars not loaded (check `.env.local`)

**Fix:**
```powershell
# Redeploy indexes
firebase deploy --only firestore:indexes

# Restart dev server
npm run dev
```

### "Missing or insufficient permissions"

**This means:**
- User doesn't have permission for this operation
- Check the rules definition for the collection
- Verify user role is correct in Firestore

**Verify user role:**
1. Go to Firebase Console → Firestore
2. Open `users` collection
3. Find your user document
4. Check the `role` field is set to `"student"` or `"faculty"`

## Production Checklist

Before going to production:

- [ ] Deploy all Firebase configurations (`firebase deploy`)
- [ ] Test club details loading with different user roles
- [ ] Test event creation as club leader
- [ ] Test community approvals as faculty
- [ ] Verify indexes are created (Firebase Console → Firestore → Indexes)
- [ ] Monitor Firestore quota usage
- [ ] Set up billing alerts
- [ ] Enable backup/restore in Firebase Console

## Commands Reference

```powershell
# Initialize Firebase (first time)
firebase init

# Deploy everything
firebase deploy

# Deploy only rules
firebase deploy --only firestore:rules
firebase deploy --only storage

# Deploy only indexes
firebase deploy --only firestore:indexes

# View deployed rules
firebase firestore:indexes

# Test rules locally (requires emulator)
firebase emulators:start
```

## Next Steps

1. **Deploy to Firebase:**
   ```powershell
   firebase deploy
   ```

2. **Test in your application:**
   - Navigate to Clubs page
   - Click on a club → details should load
   - If you're a club leader, go to club → Events tab → "Create Event" button should appear

3. **Monitor for errors:**
   - Check browser console (F12) for permission errors
   - Check Firebase Console → Firestore → Usage for quota issues

---

For more info: https://firebase.google.com/docs/firestore/security/get-started
