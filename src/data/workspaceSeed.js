import { postmanProjectSeed, postmanTeamSeed, postmanMeetingSeeds, postmanFileExampleName } from "./postmanExamples/postmanData";

// Local demo records plus the extracted Postman request examples mapped to the existing UI.
// None of these entries are live API responses or a populated database.
export const initialProjects = [
  { name: "Alpha", start: "2025-12-12", deadline: "2025-12-14", status: "active", files: 22, priority: "High", color: "violet", people: [12, 47, 11, 32], description: "Design and collaboration workspace project." },
  { name: "SepetGo", start: "2025-12-12", deadline: "2025-12-14", status: "Done", files: 22, priority: "Medium", color: "teal", people: [12, 47, 32], description: "Completed project demo." },
  ...(postmanProjectSeed ? [postmanProjectSeed] : []),
];

export const initialTeams = {
  "UI/UX": [
    ["Mohanad wahib", "Leader", 12, 14, 0], ["Sara Hassan", "", 10, 16, 1],
    ["Ali Mohamed", "", 4, 12, 2], ["Khalid Mousa", "", 11, 16, 3],
    ["Mahmoud Salah", "", 12, 14, 4], ["Ahmed Mohamed", "", 6, 12, 5],
  ],
  Development: [
    ["Wahib Salem", "Leader", 9, 12, 6], ["Omar Khaled", "", 7, 10, 7],
    ["Youssef Ali", "", 8, 11, 8], ["Nour Ahmed", "", 5, 9, 9],
  ],
  Marketing: [
    ["Mona Hassan", "Leader", 6, 8, 10], ["Salma Adel", "", 5, 8, 11],
    ["Amr Fathy", "", 4, 7, 12],
  ],
  ...(postmanTeamSeed ? { [postmanTeamSeed.name]: postmanTeamSeed.members.map((member, index) => [member.name, member.role, null, null, member.userId || index]) } : {}),
};

export const initialDashboardFiles = [
  ...(postmanFileExampleName ? [[postmanFileExampleName, "Postman upload example • metadata only", "document", { id: "postman-file-example", name: postmanFileExampleName, by: "Postman upload example", ago: "Example", size: "Metadata only", source: "postman-example" }]] : []),
  ["UX_Research_Summary.pdf", "Demo file metadata • no original file", "pdf", { id: "seed-demo-file-1", name: "UX_Research_Summary.pdf", by: "Mohanad Wahib", ago: "Demo", size: "Demo metadata", source: "demo" }],
  ["Dashboard_Layout_React.jsx", "Demo file metadata • no original file", "jsx", { id: "seed-demo-file-2", name: "Dashboard_Layout_React.jsx", by: "Wahib Salem", ago: "Demo", size: "Demo metadata", source: "demo" }],
  ["Database_Schema_v2.sql", "Demo file metadata • no original file", "sql", { id: "seed-demo-file-3", name: "Database_Schema_v2.sql", by: "Mohamed Nadir", ago: "Demo", size: "Demo metadata", source: "demo" }],
];

export const initialCalendarEvents = [...postmanMeetingSeeds];
