# e-Shram Saathi Architecture And Schema

This document translates the final PRD into a buildable architecture for the current hackathon prototype. The running app remains a browser-only React/Vite demo with mock data and localStorage persistence. The schema below describes the production-ready backend shape judges can evaluate without implying any connection to Aadhaar, UIDAI, banks, OTP providers, or government systems.

## Product Architecture

```text
Worker browser
  React/Vite frontend
  localStorage draft/profile/card/application cache
  service worker for static assets

Mock service layer
  authentication adapter
  worker profile adapter
  scheme recommendation adapter
  application tracking adapter
  grievance/help adapter
  WorkSaathi knowledge adapter

Future production backend
  API gateway
  auth/session service
  worker profile service
  scheme eligibility service
  application workflow service
  help/grievance service
  WorkSaathi retrieval service
  audit and notification service

Future data stores
  PostgreSQL for relational records
  search index for FAQs/schemes/services
  object storage for user-uploaded documents
```

## Core Data Model

```prisma
model User {
  id              String   @id @default(uuid())
  phone           String   @unique
  preferredLang   String   @default("en")
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  workerProfile   WorkerProfile?
  applications    Application[]
  grievances      Grievance[]
  conversations   AIConversation[]
  notifications   Notification[]
}

model WorkerProfile {
  id               String   @id @default(uuid())
  userId           String   @unique
  user             User     @relation(fields: [userId], references: [id])
  fullName         String
  localName        String?
  dob              DateTime
  gender           String
  stateCode        String
  district         String
  occupation       String
  occupationGroup  String
  monthlyIncome    Int?
  pincode          String
  isMigrantWorker  Boolean  @default(false)
  isMock           Boolean  @default(false)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}

model Scheme {
  id             String   @id
  title          String
  category       String
  description    String
  eligibility    String
  documents      String[]
  nextAction     String
  sourceUrl      String?
  isActive       Boolean  @default(true)
  createdAt      DateTime @default(now())
}

model SchemeRecommendation {
  id              String   @id @default(uuid())
  userId          String
  schemeId        String
  score           Int
  reason          String
  missingInfo     String[]
  isMock          Boolean  @default(false)
  createdAt       DateTime @default(now())
}

model Application {
  id              String   @id @default(uuid())
  userId          String
  schemeId        String
  referenceNo     String   @unique
  status          String
  currentStep     String
  isMock          Boolean  @default(false)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  events          ApplicationStatusEvent[]
}

model ApplicationStatusEvent {
  id              String   @id @default(uuid())
  applicationId   String
  application     Application @relation(fields: [applicationId], references: [id])
  label           String
  detail          String
  status          String
  happenedAt      DateTime @default(now())
}

model Grievance {
  id              String   @id @default(uuid())
  userId          String
  referenceNo     String   @unique
  category        String
  description     String
  status          String
  isMock          Boolean  @default(false)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model HelpArticle {
  id              String   @id
  title           String
  category        String
  language        String
  body            String
  tags            String[]
  updatedAt       DateTime @updatedAt
}

model Notification {
  id              String   @id @default(uuid())
  userId          String
  title           String
  body            String
  channel         String
  readAt          DateTime?
  createdAt       DateTime @default(now())
}

model AIConversation {
  id              String   @id @default(uuid())
  userId          String
  channel         String
  lastQuestion    String
  groundedAnswer  String
  isMock          Boolean  @default(false)
  createdAt       DateTime @default(now())
}
```

## API Contracts

```text
POST /api/auth/mock-otp/request
POST /api/auth/mock-otp/verify
GET  /api/profile/me
PUT  /api/profile/me
GET  /api/schemes
POST /api/schemes/recommend
POST /api/applications
GET  /api/applications/:referenceNo
POST /api/grievances
GET  /api/help/search?q=
POST /api/worksaathi/ask
```

## Demo Integration Rule

Every running feature in this prototype is explicitly labeled as demo/mock. The frontend simulates backend calls with React state and localStorage so judges can complete the full worker journey without exposing real personal data or hitting real government services.
