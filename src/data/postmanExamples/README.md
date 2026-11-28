# Postman JSON Examples

This folder contains request payload examples and saved response examples extracted from the CollabSpace AI Postman collection.

- `postman-examples-extracted.json`: full collection examples organized by API folder.
- Other JSON files: examples grouped by Postman folder.
- `index.js`: import the full collection from the app.

Usage:

```js
import postmanExamples from './data/postmanExamples';
// postmanExamples.folders contains the extracted examples.
```

**Note:** This is sample API data only. It is not a complete database, and it is not connected to a backend/API Base URL.


## Front-end usage

`postmanData.js` maps selected request examples into the existing Project, Task, Team, Meeting, Profile, File, Authentication, AI Assistant, and Chat UI. The Project, Task, Team, and Meeting examples are also seeded into their existing lists once, with localStorage migration that preserves existing records. The collection has request payload examples but no populated list responses for most resources, and the project has no connected backend; localStorage remains the saved UI data.
