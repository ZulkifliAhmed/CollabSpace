import { postmanTaskSeed } from "./postmanExamples/postmanData";

const initialTasks = [
  { id: 1, title: "Creat Wireframes", desc: "Initial layout and structure for main page", priority: "High", progress: 82, status: "To-do", project: "Alpha", assignee: "Me" },
  { id: 2, title: "User Research Analysis", desc: "Initial layout and structure for main page", priority: "Medium", progress: 0, status: "To-do", project: "Alpha", assignee: "Me" },
  { id: 3, title: "Design System Updates", desc: "Update component library with new brand color", priority: "Low", progress: 0, status: "To-do", project: "Alpha", assignee: "Me" },
  { id: 4, title: "Chat Screen Prototyping", desc: "Create interactive prototype for Chat screen", priority: "High", progress: 62, status: "In Progress", project: "Alpha", assignee: "Me" },
  { id: 5, title: "Create Miro interaction", desc: "Initial layout and structure for main page", priority: "Low", progress: 32, status: "In Progress", project: "Alpha", assignee: "Me" },
  { id: 6, title: "Mobile Responsiveness", desc: "Create interactive prototype for Chat screen", priority: "High", progress: 0, status: "In Review", project: "Alpha", assignee: "Me" },
  { id: 7, title: "Accessibility Audit", desc: "Initial layout and structure for main page", priority: "Low", progress: 0, status: "In Review", project: "Alpha", assignee: "Me" },
  { id: 8, title: "Login Screen", desc: "Create interactive prototype for Chat screen", priority: "High", progress: 100, status: "Completed Tasks", project: "Alpha", assignee: "Me" },
  { id: 9, title: "Survey", desc: "Initial layout and structure for main page", priority: "Low", progress: 100, status: "Completed Tasks", project: "Alpha", assignee: "Me" },
  ...(postmanTaskSeed ? [postmanTaskSeed] : []),
];

export default initialTasks;
