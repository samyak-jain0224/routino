# StudyFlow

Static responsive academic dashboard for Vercel.

## Features
- Google Classroom read-only sync for active courses, assignments, student submission states, materials and announcements.
- Optional Gmail read-only academic mail view.
- Personal study checklist, routine, weekly overview, Pomodoro timer and local planner backup.
- Google access tokens are held in memory only. Planner data and OAuth Client ID are stored in this browser.
- The app never submits assignments, edits Classroom records, sends email, or modifies mailbox data.

## Google setup
1. Create a Google Cloud project and enable Google Classroom API and Gmail API.
2. Configure OAuth consent screen. Add your Google account as a test user while testing.
3. Create an OAuth Client ID of type Web application.
4. Add the deployed StudyFlow origin to Authorized JavaScript origins.
5. Paste the Client ID in StudyFlow > Connections & settings.
6. Connect Classroom and Gmail separately. Gmail uses the restricted gmail.readonly scope and is optional.

Classroom scopes are intended for a student account and read-only access. Gmail permission is optional and broader than the app's class-related search query.
