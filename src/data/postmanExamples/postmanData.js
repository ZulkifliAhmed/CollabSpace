import examples from "./postman-examples-extracted.json";

/** Read an extracted Postman request example by folder and request name. */
export function getPostmanRequestExample(folderName, requestName) {
  const folder = examples.folders.find((item) => item.folder === folderName);
  const request = folder?.requests.find((item) => item.name === requestName);
  return request?.request_example ?? null;
}

export const registerExample = getPostmanRequestExample("1. Authentication", "Register request") || {};
export const adminLoginExample = getPostmanRequestExample("1. Authentication", "Login (Admin)") || {};
export const managerLoginExample = getPostmanRequestExample("1. Authentication", "Login (Project Manager)") || {};
export const memberLoginExample = getPostmanRequestExample("1. Authentication", "Login (Team Member)") || {};
export const projectExample = getPostmanRequestExample("4. Projects", "Create Project") || {};
export const taskExample = getPostmanRequestExample("5. Tasks & Kanban Board", "Create Task") || {};
export const meetingExample = getPostmanRequestExample("6. Meetings & AI Summaries", "Schedule Meeting") || {};
export const meetingUpdateExample = getPostmanRequestExample("6. Meetings & AI Summaries", "Update Meeting / Reschedule") || {};
export const meetingAttendanceExample = getPostmanRequestExample("6. Meetings & AI Summaries", "Mark Attendance") || {};
export const meetingTranscriptExample = getPostmanRequestExample("6. Meetings & AI Summaries", "Generate AI Meeting Summary") || {};
export const meetingSummaryExample = getPostmanRequestExample("6. Meetings & AI Summaries", "Update Meeting Summary Manually") || {};
export const teamExample = getPostmanRequestExample("3. Teams", "Create Team") || {};
export const teamUpdateExample = getPostmanRequestExample("3. Teams", "Update Team") || {};
export const teamAssignExample = getPostmanRequestExample("3. Teams", "Assign Members to Team") || {};
export const projectAssignTeamsExample = getPostmanRequestExample("4. Projects", "Assign Teams to Project") || {};
export const projectUpdateExample = getPostmanRequestExample("4. Projects", "Update Project") || {};
export const taskUpdateExample = getPostmanRequestExample("5. Tasks & Kanban Board", "Update Task") || {};
export const taskAssignExample = getPostmanRequestExample("5. Tasks & Kanban Board", "Assign Task") || {};
export const profileFormExample = getPostmanRequestExample("2. Profile", "Update Profile with Avatar (form-data)") || {};
export const fileProjectExample = getPostmanRequestExample("7. File Management", "Upload File to Project") || {};
export const fileTaskExample = getPostmanRequestExample("7. File Management", "Upload File to Task") || {};
export const aiQuestionExample = getPostmanRequestExample("10. Dashboard & AI Assistant", "Ask AI Assistant (General Workspace Q&A)") || {};
export const aiProjectQuestionExample = getPostmanRequestExample("10. Dashboard & AI Assistant", "Ask AI Assistant (Project-Scoped)") || {};
export const aiOverdueQuestionExample = getPostmanRequestExample("10. Dashboard & AI Assistant", "Ask AI Assistant (Overdue Tasks Audit)") || {};
export const chatMessageExample = getPostmanRequestExample("8. Real-Time Project Chat", "Send Message (with Mentions & Attachment)") || {};
export const chatReplyExample = getPostmanRequestExample("8. Real-Time Project Chat", "Send Thread Reply") || {};
export const chatEditExample = getPostmanRequestExample("8. Real-Time Project Chat", "Edit Message") || {};

export function getProfileExampleFields() {
  const fields = profileFormExample.form_data_example || [];
  return Object.fromEntries(fields.filter((field) => field.type === "text").map(({ key, value }) => [key, value]));
}


export const postmanProjectSeed = projectExample.name ? {
  id: "postman-project-example",
  name: projectExample.name,
  start: projectExample.start_date || "",
  deadline: projectExample.deadline || "",
  status: "active",
  files: 0,
  priority: projectExample.priority || "Medium",
  color: "violet",
  people: (projectExample.members || []).map((member) => member.user_id),
  teams: projectExample.teams || [],
  description: projectExample.description || "",
  source: "postman-example",
} : null;

export const postmanTaskSeed = taskExample.name ? {
  id: "postman-task-example",
  title: taskExample.name,
  desc: taskExample.description || "",
  priority: taskExample.priority || "Medium",
  progress: 0,
  status: taskExample.status === "Pending" ? "To-do" : taskExample.status || "To-do",
  project: postmanProjectSeed?.name || "",
  assignee: "Me",
  assignedUserId: taskExample.assigned_to ?? null,
  teamId: taskExample.team_id ?? null,
  dueDate: taskExample.due_date || "",
  source: "postman-example",
} : null;

export const postmanTeamSeed = teamExample.name ? {
  name: teamExample.name,
  description: teamExample.description || "",
  members: (teamExample.members || []).map((member) => ({
    userId: member.user_id,
    name: `User #${member.user_id}`,
    role: member.role_in_team || "Team Member",
    taskCountsAvailable: false,
  })),
} : null;

export const postmanMeetingSeeds = [
  meetingExample.title ? {
    id: "postman-meeting-example",
    title: meetingExample.title,
    description: meetingExample.description || "",
    date: meetingExample.meeting_date || "",
    startTime: (meetingExample.start_time || "").slice(0, 5),
    endTime: (meetingExample.end_time || "").slice(0, 5),
    meetingLink: meetingExample.meeting_link || "",
    projectId: meetingExample.project_id ?? null,
    participants: meetingExample.participants || [],
    people: (meetingExample.participants || []).length,
    source: "postman-example",
  } : null,
  meetingUpdateExample.title ? {
    id: "postman-meeting-rescheduled-example",
    title: meetingUpdateExample.title,
    description: meetingExample.description || "",
    date: meetingUpdateExample.meeting_date || "",
    startTime: (meetingUpdateExample.start_time || "").slice(0, 5),
    endTime: (meetingUpdateExample.end_time || "").slice(0, 5),
    meetingLink: meetingUpdateExample.meeting_link || "",
    projectId: meetingExample.project_id ?? null,
    participants: meetingExample.participants || [],
    people: (meetingExample.participants || []).length,
    source: "postman-example",
  } : null,
].filter(Boolean);

export const postmanMeetingSeed = postmanMeetingSeeds[0] || null;

export function mergePostmanMeetingSeeds(events) {
  const cleaned = (Array.isArray(events) ? events : []).filter((event) => !/^seed-[1-6]$/.test(String(event?.id || "")));
  const merged = [...cleaned];
  postmanMeetingSeeds.forEach((seed) => {
    const index = merged.findIndex((event) => event?.id === seed.id || event?.title === seed.title);
    if (index >= 0) merged[index] = { ...merged[index], ...seed };
    else merged.push(seed);
  });
  return merged;
}

export const postmanFileExampleName = (() => {
  const fields = fileProjectExample.form_data_example || [];
  return fields.find((field) => field.key === "name")?.value || "";
})();

export const postmanDemoUsers = [
  { ...adminLoginExample, name: "Admin", role: "Admin" },
  { ...managerLoginExample, name: "Project Manager", role: "Project Manager" },
  { ...memberLoginExample, name: "Team Member", role: "Team Member" },
].filter((user) => user.email && user.password);
