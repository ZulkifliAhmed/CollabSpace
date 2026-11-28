import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/dashboard/Dashboard";
import Projects from "./pages/projects/Projects";
import ProjectDetails from "./pages/projects/ProjectDetails";
import Tasks from "./pages/tasks/Tasks";
import Meetings from "./pages/meetings/Meetings";
import Chats from "./pages/chats/Chats";
import AskAI from "./pages/dashboard/AskAi";
import Reports from "./pages/reports/Reports";
import Profile from "./pages/profile/Profile";
import Auth from "./pages/auth/Auth";
import JoinMeeting from "./pages/meetings/JoinMeeting";

function RequireAuth({ children }) {
  let session = null;
  try {
    session = JSON.parse(localStorage.getItem("collabspace_demo_session") || sessionStorage.getItem("collabspace_demo_session") || "null");
  } catch {
    session = null;
  }
  return session?.email ? children : <Navigate to="/signin" replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/signin" element={<Auth />} />
      <Route path="/signup" element={<Auth signup />} />
      <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
      <Route path="/projects" element={<RequireAuth><Projects /></RequireAuth>} />
      <Route path="/projects/details" element={<RequireAuth><ProjectDetails /></RequireAuth>} />
      <Route path="/projects/detalse" element={<RequireAuth><ProjectDetails /></RequireAuth>} />
      <Route path="/tasks" element={<RequireAuth><Tasks /></RequireAuth>} />
      <Route path="/meetings" element={<RequireAuth><Meetings /></RequireAuth>} />
      <Route path="/chats" element={<RequireAuth><Chats /></RequireAuth>} />
      <Route path="/ai" element={<RequireAuth><AskAI /></RequireAuth>} />
      <Route path="/reports" element={<RequireAuth><Reports /></RequireAuth>} />
      <Route path="/overview/*" element={<RequireAuth><Profile /></RequireAuth>} />
      <Route path="/join-meeting" element={<RequireAuth><JoinMeeting /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
