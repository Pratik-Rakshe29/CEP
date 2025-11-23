# Quick Setup Guide - Club Approval System

## What's New

Your CampusLink platform now has a complete club approval workflow:

✅ Students can request to create clubs  
✅ Faculty can review and approve/decline requests  
✅ Role-based dashboards for students and faculty  
✅ Automatic status tracking and notifications  

## Files Added/Modified

### New Files
- `src/pages/CreateClub.tsx` - Club creation form for students
- `src/pages/FacultyDashboard.tsx` - Faculty request management dashboard
- `CLUB_APPROVAL_SYSTEM.md` - Detailed documentation

### Modified Files
- `src/config/firestore.ts` - Added clubRequestService
- `src/context/AuthContext.tsx` - Added faculty support
- `src/components/layouts/DashboardLayout.tsx` - Role-based navigation
- `src/App.tsx` - New routes

## How to Use

### For Students

1. **Create a Club**
   - Click "Create Club" button in header
   - Fill out the form with club details
   - Select a faculty advisor
   - Submit for approval
   - Wait for faculty review

2. **Track Request Status**
   - View pending requests in dashboard
   - Get notified when approved/declined

### For Faculty

1. **Review Requests**
   - Go to Faculty Dashboard (`/faculty-dashboard`)
   - View pending club requests
   - Review club details

2. **Approve or Decline**
   - Click "Approve" to create the club
   - Click "Decline" and provide reason
   - View history in respective tabs

## Database Setup

### Create Firestore Collection

Create a new collection in Firestore called `clubRequests` with the following structure:

```
clubRequests/
├── {requestId}
│   ├── clubId: string
│   ├── clubName: string
│   ├── studentId: string
│   ├── studentName: string
│   ├── studentEmail: string
│   ├── facultyId: string
│   ├── description: string
│   ├── category: string
│   ├── mission: string (optional)
│   ├── tags: array
│   ├── status: "Pending" | "Approved" | "Declined"
│   ├── rejectionReason: string (optional)
│   ├── requestedAt: timestamp
│   ├── reviewedAt: timestamp (optional)
│   └── updatedAt: timestamp
```

### Firestore Security Rules

Add these rules to your Firestore security rules:

```javascript
// Club Requests Collection
match /clubRequests/{document=**} {
  // Students can create requests
  allow create: if request.auth != null && 
                   request.resource.data.studentId == request.auth.uid;
  
  // Students can read their own requests
  allow read: if request.auth != null && 
                 (resource.data.studentId == request.auth.uid ||
                  resource.data.facultyId == request.auth.uid);
  
  // Faculty can update requests they're assigned to
  allow update: if request.auth != null && 
                   resource.data.facultyId == request.auth.uid;
}
```

## Testing the Feature

### Test as Student

1. Create a test student account
2. Go to `/create-club`
3. Fill out the form
4. Submit request
5. Check Firestore to verify request was created

### Test as Faculty

1. Create a test faculty account
2. Go to `/faculty-dashboard`
3. You should see pending requests
4. Try approving/declining a request
5. Check Firestore to verify status updated

## Troubleshooting

### Faculty not showing in dropdown
- Ensure faculty documents exist in `faculty` collection
- Check that faculty documents have proper structure

### Request not appearing in faculty dashboard
- Verify `facultyId` in request matches faculty document ID
- Check browser console for errors
- Verify Firestore rules allow read access

### Approval not working
- Check Firestore rules allow updates
- Verify both `clubRequests` and `clubs` collections exist
- Check browser console for error messages

## Next Steps

1. **Test the workflow** with sample data
2. **Configure Firestore rules** for production
3. **Add email notifications** (optional enhancement)
4. **Deploy to production**
5. **Monitor usage** and gather feedback

## Key Features

### Student Dashboard
- "Create Club" button in header
- View club requests status
- Track joined clubs and registered events

### Faculty Dashboard
- Overview statistics (pending, approved, declined)
- Tabbed interface for request management
- Detailed request information
- Approve/decline with confirmation dialogs
- View rejection reasons

### Automatic Features
- User type detection (student vs faculty)
- Role-based navigation
- Status tracking with timestamps
- Request history

## API Reference

### Club Request Service

```typescript
// Submit a new club request
await clubRequestService.submitClubRequest({
  clubId: string,
  clubName: string,
  studentId: string,
  studentName: string,
  studentEmail: string,
  facultyId: string,
  description: string,
  category: string,
  mission?: string,
  tags: string[],
  status: "Pending"
});

// Get all requests for a faculty member
const requests = await clubRequestService.getFacultyRequests(facultyId);

// Get pending requests only
const pending = await clubRequestService.getPendingRequests(facultyId);

// Approve a request
await clubRequestService.approveRequest(requestId, clubId, facultyId);

// Decline a request
await clubRequestService.declineRequest(requestId, rejectionReason);
```

## Performance Considerations

- Requests are indexed by `facultyId` and `status` for fast queries
- Pagination can be added for large request lists
- Consider caching faculty list for dropdown

## Security Notes

- All operations require authentication
- Faculty can only see their assigned requests
- Students can only create requests for themselves
- Firestore rules enforce these restrictions

## Support

For detailed documentation, see `CLUB_APPROVAL_SYSTEM.md`

For issues or questions, check the troubleshooting section above.

---

**Version**: 1.0  
**Last Updated**: November 2024  
**Status**: Ready for Testing
