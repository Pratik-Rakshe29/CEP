# Club Approval System - Workflow Diagram

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CampusLink Platform                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
            ┌───────▼────────┐  ┌──────▼────────┐
            │   STUDENT      │  │    FACULTY    │
            │   Dashboard    │  │   Dashboard   │
            └────────────────┘  └───────────────┘
                    │                   │
                    │                   │
            ┌───────▼────────┐  ┌──────▼────────┐
            │  Create Club   │  │ Review Requests│
            │   Request      │  │  (Approve/    │
            │                │  │   Decline)    │
            └────────────────┘  └───────────────┘
                    │                   │
                    └─────────┬─────────┘
                              │
                    ┌─────────▼─────────┐
                    │  clubRequests     │
                    │  Collection       │
                    │  (Firestore)      │
                    └───────────────────┘
```

## Student Flow - Create Club

```
┌──────────────────────────────────────────────────────────────────┐
│ STUDENT CREATES CLUB REQUEST                                     │
└──────────────────────────────────────────────────────────────────┘

1. Student Login
   │
   ├─► Dashboard (/dashboard)
   │
   ├─► Click "Create Club" Button
   │
   ├─► CreateClub Page (/create-club)
   │   ├─ Fill Club Name
   │   ├─ Select Category
   │   ├─ Write Description
   │   ├─ Add Mission (optional)
   │   ├─ Add Tags (optional)
   │   └─ Select Faculty Advisor
   │
   ├─► Form Validation
   │   ├─ Check required fields
   │   ├─ Validate text lengths
   │   └─ Verify faculty selected
   │
   ├─► Submit Request
   │   │
   │   └─► clubRequestService.submitClubRequest()
   │       │
   │       └─► Create document in clubRequests collection
   │           ├─ status: "Pending"
   │           ├─ requestedAt: current timestamp
   │           └─ studentId: current user ID
   │
   ├─► Success Message
   │   └─ "Club request submitted successfully!"
   │
   └─► Redirect to Dashboard
       └─ After 2 seconds
```

## Faculty Flow - Review & Approve

```
┌──────────────────────────────────────────────────────────────────┐
│ FACULTY REVIEWS AND APPROVES CLUB REQUEST                        │
└──────────────────────────────────────────────────────────────────┘

1. Faculty Login
   │
   ├─► Faculty Dashboard (/faculty-dashboard)
   │
   ├─► View Statistics
   │   ├─ Pending Requests: X
   │   ├─ Approved Clubs: Y
   │   └─ Declined Requests: Z
   │
   ├─► Click "Pending" Tab
   │   │
   │   └─► Load Pending Requests
   │       └─ clubRequestService.getPendingRequests(facultyId)
   │
   ├─► Review Request Details
   │   ├─ Club Name
   │   ├─ Student Name & Email
   │   ├─ Category & Description
   │   ├─ Mission & Tags
   │   └─ Submission Date
   │
   ├─► Decision Point
   │   │
   │   ├─► APPROVE
   │   │   │
   │   │   ├─ Click "Approve" Button
   │   │   │
   │   │   ├─ Confirmation Dialog
   │   │   │  └─ "Approve this club?"
   │   │   │
   │   │   ├─ clubRequestService.approveRequest()
   │   │   │  ├─ Update status: "Approved"
   │   │   │  ├─ Set reviewedAt: current timestamp
   │   │   │  └─ Update club document
   │   │   │
   │   │   ├─ Success Message
   │   │   │  └─ "Club approved successfully!"
   │   │   │
   │   │   └─ Move to "Approved" Tab
   │   │
   │   └─► DECLINE
   │       │
   │       ├─ Click "Decline" Button
   │       │
   │       ├─ Decline Dialog
   │       │  ├─ "Decline this club?"
   │       │  └─ Text area for reason
   │       │
   │       ├─ Enter Rejection Reason
   │       │  └─ "Club name conflicts with existing..."
   │       │
   │       ├─ clubRequestService.declineRequest()
   │       │  ├─ Update status: "Declined"
   │       │  ├─ Set rejectionReason: provided text
   │       │  ├─ Set reviewedAt: current timestamp
   │       │  └─ Update updatedAt: current timestamp
   │       │
   │       ├─ Success Message
   │       │  └─ "Club request declined"
   │       │
   │       └─ Move to "Declined" Tab
   │
   └─► View History
       ├─ Approved Tab: All approved clubs
       └─ Declined Tab: All declined requests with reasons
```

## Database State Transitions

```
┌─────────────────────────────────────────────────────────────────┐
│ CLUB REQUEST STATE MACHINE                                      │
└─────────────────────────────────────────────────────────────────┘

                    ┌──────────────┐
                    │   PENDING    │
                    │  (Initial)   │
                    └──────┬───────┘
                           │
                ┌──────────┴──────────┐
                │                     │
         ┌──────▼──────┐      ┌──────▼──────┐
         │  APPROVED   │      │  DECLINED   │
         │  (Final)    │      │  (Final)    │
         └─────────────┘      └─────────────┘

Transitions:
- PENDING → APPROVED: Faculty clicks Approve
- PENDING → DECLINED: Faculty clicks Decline + provides reason
- No reverse transitions (immutable once reviewed)
```

## Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│ FIRESTORE COLLECTIONS INTERACTION                               │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────┐
│  users          │
│  (Students)     │
├─────────────────┤
│ id              │
│ name            │
│ email           │
│ joinedClubs[]   │
│ registeredEv[]  │
└────────┬────────┘
         │
         │ creates
         │
         ▼
┌─────────────────────────────────────────┐
│  clubRequests                           │
├─────────────────────────────────────────┤
│ id                                      │
│ clubId (temp, updated on approval)      │
│ clubName                                │
│ studentId ──────────────────────┐       │
│ studentName                     │       │
│ studentEmail                    │       │
│ facultyId ──────────────┐       │       │
│ description             │       │       │
│ category                │       │       │
│ mission                 │       │       │
│ tags[]                  │       │       │
│ status                  │       │       │
│ rejectionReason         │       │       │
│ requestedAt             │       │       │
│ reviewedAt              │       │       │
│ updatedAt               │       │       │
└─────────────────────────┼───────┼───────┘
                          │       │
                          │       │
         ┌────────────────┘       │
         │                        │
         ▼                        ▼
    ┌─────────────┐        ┌──────────────┐
    │  faculty    │        │  clubs       │
    │ (Advisors)  │        │ (Created)    │
    ├─────────────┤        ├──────────────┤
    │ id          │        │ id           │
    │ name        │        │ name         │
    │ email       │        │ category     │
    │ department  │        │ description  │
    │ managed[]   │        │ members[]    │
    └─────────────┘        │ leadership   │
                           │ status       │
                           └──────────────┘
```

## Authentication & Authorization Flow

```
┌──────────────────────────────────────────────────────────────────┐
│ USER TYPE DETECTION & ROUTING                                   │
└──────────────────────────────────────────────────────────────────┘

User Login
    │
    ├─► Firebase Auth
    │   └─ Get UID
    │
    ├─► Check users collection
    │   │
    │   ├─ Found? ──► userType = "student"
    │   │             └─► Redirect to /dashboard
    │   │
    │   └─ Not found?
    │       │
    │       ├─► Check faculty collection
    │       │   │
    │       │   ├─ Found? ──► userType = "faculty"
    │       │   │             └─► Redirect to /faculty-dashboard
    │       │   │
    │       │   └─ Not found?
    │       │       └─► Error: User not found
    │       │
    │       └─► Set userType in AuthContext
    │
    └─► Navigation updates based on userType
        ├─ Student: Dashboard, Clubs, Events, Profile
        └─ Faculty: Dashboard, Requests, Profile
```

## Component Hierarchy

```
┌──────────────────────────────────────────────────────────────────┐
│ COMPONENT STRUCTURE                                              │
└──────────────────────────────────────────────────────────────────┘

App
├── AuthProvider
│   └── QueryClientProvider
│       └── TooltipProvider
│           ├── BrowserRouter
│           │   └── Routes
│           │       ├── / (Index)
│           │       ├── /auth (Auth)
│           │       ├── /dashboard (Dashboard)
│           │       │   └── DashboardLayout
│           │       ├── /create-club (CreateClub) ◄── NEW
│           │       │   └── DashboardLayout
│           │       ├── /faculty-dashboard (FacultyDashboard) ◄── NEW
│           │       │   └── DashboardLayout
│           │       ├── /clubs (Clubs)
│           │       │   └── DashboardLayout
│           │       ├── /events (Events)
│           │       │   └── DashboardLayout
│           │       ├── /profile (Profile)
│           │       │   └── DashboardLayout
│           │       └── * (NotFound)
│           ├── Toaster
│           └── Sonner
```

## Request Lifecycle Timeline

```
┌──────────────────────────────────────────────────────────────────┐
│ COMPLETE REQUEST LIFECYCLE                                      │
└──────────────────────────────────────────────────────────────────┘

T0: Student submits request
    └─ Document created in clubRequests
       ├─ status: "Pending"
       ├─ requestedAt: T0
       └─ updatedAt: T0

T1: Faculty reviews request
    └─ Faculty opens /faculty-dashboard
       └─ Sees request in Pending tab

T2: Faculty makes decision
    
    Option A: APPROVE
    └─ Document updated
       ├─ status: "Approved"
       ├─ reviewedAt: T2
       ├─ updatedAt: T2
       └─ Club document created/updated
    
    Option B: DECLINE
    └─ Document updated
       ├─ status: "Declined"
       ├─ rejectionReason: "..."
       ├─ reviewedAt: T2
       └─ updatedAt: T2

T3+: Request in final state
    └─ Visible in Approved/Declined tabs
       └─ No further changes possible
```

## Error Handling Flow

```
┌──────────────────────────────────────────────────────────────────┐
│ ERROR HANDLING PATHS                                             │
└──────────────────────────────────────────────────────────────────┘

User Action
    │
    ├─► Validation Error
    │   └─ Display error message
    │       └─ User corrects and retries
    │
    ├─► Network Error
    │   └─ Display error message
    │       └─ User retries
    │
    ├─► Database Error
    │   └─ Log to console
    │       └─ Display generic error message
    │           └─ User retries or contacts support
    │
    └─► Success
        └─ Display success message
            └─ Proceed with next action
```

---

This diagram provides a complete visual representation of the club approval system workflow, data flow, and component interactions.
