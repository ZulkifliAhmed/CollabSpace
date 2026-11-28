# CollabSpace

React + Vite front-end demo for a collaboration workspace.

## Setup

```bash
npm install
npm run dev
```

Build the production bundle:

```bash
npm run build
```

## Data

- Extracted Postman request examples are stored in `src/data/postmanExamples/`.
- Existing Project, Task, Team, Meeting, Profile, File, Authentication, Chat, and AI UI uses selected payloads from the examples.
- Postman Project, Task, Team, and Meeting examples are mapped into existing seed lists; a one-time localStorage migration appends them without overwriting saved records.
- Dashboard and Project overview charts use saved tasks/projects and date fields where available. Date-based charts only include records that have due dates.
- Existing UI seed records remain demo content. File entries marked as metadata do not include original file bytes and cannot be downloaded.
- Tasks, projects, meetings, profile settings, chats, reports, and uploaded files are stored locally in browser `localStorage`.

## Demo limitations

- Authentication is a local demo session. Postman sample login accounts are accepted by the demo login.
- CollabSpace AI does not call a real AI service.
- Meeting links open the supplied external link if present; no in-app video service is connected.
- Reports are calculated from local data and date fields; no backend report service is connected.
- There is no server-side sync, backend, or database.
