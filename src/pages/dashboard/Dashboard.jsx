import "./Dashboard.css";
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, useParams, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  CalendarDays,
  MessageCircle,
  BrainCircuit,
  ChartNoAxesCombined,
  Search,
  Bell,
  ChevronDown,
  Plus,
  MoreHorizontal,
  ArrowUpRight,
  Paperclip,
  Smile,
  Send,
  Users,
  Clock,
  FileText,
  Video,
  Play,
  Menu,
  X,
  Mic,
  Settings,
  LogOut,
  UserRound,
  Filter,
  Download,
  Calendar,
  Check,
  PanelRight,
  Image,
  Link as LinkIcon,
  Sparkles,
  Edit,
  Briefcase,
  CheckCircle2,
  FileDown,
  Mail,
  Phone,
  HelpCircle,
} from "lucide-react";
import usePersistentState from "../../hooks/usePersistentState";
import initialTasks from "../../data/initialTasks";
import Card from "../../components/Card/Card";
import Shell from "../../components/Shell/Shell";
import Title from "../../components/Title/Title";
import Button from "../../components/Button/Button";
import Stat from "../../components/Stat/Stat";
import {
  initialProjects,
  initialTeams,
  initialDashboardFiles,
  initialCalendarEvents,
} from "../../data/workspaceSeed";
import {
  postmanMeetingSeeds,
  mergePostmanMeetingSeeds,
} from "../../data/postmanExamples/postmanData";

function dashboardLocalDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function normalizeDashboardMeeting(event, today) {
  if (event.date || event.meeting_date)
    return { ...event, date: event.date || event.meeting_date };
  const base = new Date(today);
  base.setHours(0, 0, 0, 0);
  base.setDate(
    base.getDate() - ((base.getDay() + 6) % 7) + (Number(event.day) || 0),
  );
  return { ...event, date: dashboardLocalDate(base) };
}
function dashboardMeetingTime(event) {
  if (event.time) return event.time;
  const start = event.startTime || event.start_time || "";
  const end = event.endTime || event.end_time || "";
  return start && end
    ? `${start.slice(0, 5)} - ${end.slice(0, 5)}`
    : start.slice(0, 5) || "Time not set";
}
function dashboardMeetingMinutes(event) {
  const value = event.startTime || event.start_time || event.time || "";
  const match = String(value).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 0;
  let hour = Number(match[1]);
  if (match[3]) {
    hour %= 12;
    if (match[3].toUpperCase() === "PM") hour += 12;
  }
  return hour * 60 + Number(match[2]);
}
function buildDashboardChart(tasks, projectFilter, period) {
  const now = new Date();
  const selected = tasks.filter(
    (task) =>
      (projectFilter === "All Projects" || task.project === projectFilter) &&
      task.dueDate,
  );
  let labels, counts;
  if (period === "This Month") {
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    labels = Array.from({ length: days }, (_, index) => String(index + 1));
    counts = labels.map(
      (day) =>
        selected.filter((task) => {
          const date = new Date(`${task.dueDate}T00:00:00`);
          return (
            date.getFullYear() === now.getFullYear() &&
            date.getMonth() === now.getMonth() &&
            date.getDate() === Number(day)
          );
        }).length,
    );
  } else {
    labels = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    counts = labels.map(
      (_, month) =>
        selected.filter((task) => {
          const date = new Date(`${task.dueDate}T00:00:00`);
          return (
            date.getFullYear() === now.getFullYear() &&
            date.getMonth() === month
          );
        }).length,
    );
  }
  const max = Math.max(1, ...counts);
  const points = counts.map((value, index) => ({
    x: labels.length === 1 ? 0 : (index / (labels.length - 1)) * 580,
    y: 205 - (value / max) * 185,
  }));
  const line = points.length
    ? `M ${points.map((point) => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" L ")}`
    : "";
  const fill = line ? `${line} L 580 205 L 0 205 Z` : "";
  const labelIndices =
    period === "This Month"
      ? [0, 4, 9, 14, 19, 24, 29].filter((index) => index < labels.length)
      : [0, 2, 4, 6, 8, 10];
  const axisLabels = labelIndices.map((index) => labels[index]);
  const hasData = counts.some((value) => value > 0);
  const ticks = hasData
    ? [
        max,
        Math.ceil(max * 0.75),
        Math.ceil(max * 0.5),
        Math.ceil(max * 0.25),
        0,
      ]
    : [0, 0, 0, 0, 0];
  return { labels, counts, max, line, fill, axisLabels, ticks, hasData };
}

function Dashboard() {
  const [prompt, setPrompt] = useState("");
  const [tasks] = usePersistentState("collabspace_tasks", initialTasks);
  const [projects] = usePersistentState(
    "collabspace_projects",
    initialProjects,
  );
  const pending = tasks.filter((t) => t.status === "To-do").length;
  const inProgress = tasks.filter(
    (t) => t.status === "In Progress" || t.status === "In Review",
  ).length;
  const completed = tasks.filter((t) => t.status === "Completed Tasks").length;
  const total = tasks.length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;
  const navigate = useNavigate();
  const [period, setPeriod] = useState("This Year");
  const [project, setProject] = useState("All Projects");
  const [selectedTeam, setSelectedTeam] = useState("UI/UX");
  const teams = initialTeams;
  const team = teams[selectedTeam] || teams[Object.keys(teams)[0]];
  const [calendarEvents, setCalendarEvents] = usePersistentState(
    "collabspace_meetings",
    initialCalendarEvents,
  );
  useEffect(() => {
    setCalendarEvents((current) => mergePostmanMeetingSeeds(current));
  }, [setCalendarEvents]);
  const normalizedMeetings = calendarEvents.map((event) =>
    normalizeDashboardMeeting(event, new Date()),
  );
  const sortedMeetings = normalizedMeetings.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      dashboardMeetingMinutes(a) - dashboardMeetingMinutes(b),
  );
  const postmanMeetings = sortedMeetings.filter((event) =>
    postmanMeetingSeeds.some(
      (seed) => seed.id === event.id || seed.title === event.title,
    ),
  );
  const otherMeetings = sortedMeetings.filter(
    (event) =>
      !postmanMeetingSeeds.some(
        (seed) => seed.id === event.id || seed.title === event.title,
      ),
  );
  const meetings = [...postmanMeetings, ...otherMeetings]
    .slice(0, 3)
    .map((event, i) => [
      event.title,
      new Date(`${event.date}T00:00:00`).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      dashboardMeetingTime(event),
      i,
      event,
    ]);
  const chart = buildDashboardChart(tasks, project, period);
  const gaugeAngle = 180 - completionRate * 1.8;
  const gaugeNeedleX = 51 + 27 * Math.cos((gaugeAngle * Math.PI) / 180);
  const gaugeNeedleY = 52 - 27 * Math.sin((gaugeAngle * Math.PI) / 180);
  const [uploadedFiles] = usePersistentState("collabspace_project_files", []);
  const files = [
    ...uploadedFiles
      .slice(0, 3)
      .map((file) => [
        file.name,
        `By ${file.by || "You"} • ${file.ago || "Recently"}`,
        file.name.split(".").pop()?.toLowerCase() || "file",
        file,
      ]),
    ...initialDashboardFiles,
  ].slice(0, 3);
  return (
    <Shell>
      <div className="dash-exact">
        <section className="dash-stats">
          <div className="dash-stat">
            <div className="dash-stat-head">
              Pending Tasks
              <span className="dash-stat-icon amber">
                <Clock size={19} />
              </span>
            </div>
            <div className="dash-number">{pending}</div>
            <div className="dash-stat-trend">
              <i>↗ +9%</i>
              <span>from last month</span>
            </div>
            <div className="dash-stat-meta">
              {pending}/{total}
            </div>
            <div className="dash-track">
              <i
                className="amber-fill"
                style={{ width: `${total ? (pending / total) * 100 : 0}%` }}
              />
            </div>
          </div>
          <div className="dash-stat">
            <div className="dash-stat-head">
              In Progress
              <span className="dash-stat-icon blue">
                <ClipboardIcon />
              </span>
            </div>
            <div className="dash-number">{inProgress}</div>
            <div className="dash-stat-trend">
              <i>↗ +12%</i>
              <span>from last month</span>
            </div>
            <div className="dash-stat-meta">
              {inProgress}/{total}
            </div>
            <div className="dash-track">
              <i
                className="blue-fill"
                style={{ width: `${total ? (inProgress / total) * 100 : 0}%` }}
              />
            </div>
          </div>
          <div className="dash-stat">
            <div className="dash-stat-head">
              Completed
              <span className="dash-stat-icon green">
                <CheckSquare size={19} />
              </span>
            </div>
            <div className="dash-number">{completed}</div>
            <div className="dash-stat-trend">
              <i>↗ +16%</i>
              <span>from last month</span>
            </div>
            <div className="dash-stat-meta">
              {completed}/{total}
            </div>
            <div className="dash-track">
              <i
                className="green-fill"
                style={{ width: `${total ? (completed / total) * 100 : 0}%` }}
              />
            </div>
          </div>
          <div className="dash-stat rate-stat">
            <div className="dash-stat-head">Completion Rate</div>
            <div className="rate-gauge">
              <svg viewBox="0 0 100 65">
                <path
                  d="M9 55 A42 42 0 0 1 91 55"
                  fill="none"
                  stroke="#e9eaed"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M9 55 A42 42 0 0 1 91 55"
                  fill="none"
                  stroke="#292a2e"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={`${(completionRate / 100) * 132} 132`}
                />
                <path
                  d={`M51 52 L${gaugeNeedleX} ${gaugeNeedleY}`}
                  stroke="#292a2e"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx="51" cy="52" r="3.5" fill="white" stroke="#292a2e" />
              </svg>
            </div>
            <div className="rate-number">{completionRate}%</div>
            <div className="rate-change">
              <i>↗ +22%</i> <span>from last month</span>
            </div>
          </div>
        </section>
        <section className="dash-middle">
          <div className="dash-panel overview-panel">
            <div className="dash-panel-title">
              <h2>Project overview</h2>
              <div className="overview-filters">
                <label>
                  <ChevronDown size={16} />
                  <select
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                  >
                    <option>All Projects</option>
                    {projects.map((p) => (
                      <option key={p.name}>{p.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <ChevronDown size={16} />
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                  >
                    <option>This Year</option>
                    <option>This Month</option>
                  </select>
                </label>
              </div>
            </div>
            <p style={{ fontSize: 11, color: "#7b8492", margin: "0 0 6px" }}>
              Task due dates from saved data · {period}
            </p>
            <div className="overview-chart">
              <div className="chart-ylabels">
                {chart.ticks.map((tick, index) => (
                  <span key={index}>{tick}</span>
                ))}
              </div>
              <svg
                viewBox="0 0 580 210"
                preserveAspectRatio="none"
                className="overview-svg"
              >
                <defs>
                  <linearGradient id="overviewFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3278ff" stopOpacity=".12" />
                    <stop offset="100%" stopColor="#3278ff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {chart.hasData && (
                  <>
                    <path d={chart.fill} fill="url(#overviewFill)" />
                    <path
                      d={chart.line}
                      fill="none"
                      stroke="#347bff"
                      strokeWidth="2"
                    />
                  </>
                )}
              </svg>
              <div className="chart-months">
                {chart.axisLabels.map((label, index) => (
                  <span key={`${label}-${index}`}>{label}</span>
                ))}
              </div>
            </div>
            {!chart.hasData && (
              <p className="dashboard-empty">
                No task due-date data for this period.
              </p>
            )}
          </div>
          <div className="dash-panel active-projects">
            <div className="dash-panel-title">
              <h2>Active Projects</h2>
              <NavLink to="/projects">View All</NavLink>
            </div>
            {projects
              .filter(
                (p) =>
                  p.status != "Done" &&
                  (project === "All Projects" || p.name === project),
              )
              .slice(0, 2)
              .map((p, i) => {
                const projectTasks = tasks.filter((t) => t.project === p.name);
                const done = projectTasks.filter(
                  (t) => t.status === "Completed Tasks",
                ).length;
                const progress = projectTasks.length
                  ? Math.round((done / projectTasks.length) * 100)
                  : 0;
                return (
                  <div
                    className="active-project-item dashboard-project-click"
                    key={p.name}
                    role="link"
                    tabIndex={0}
                    onClick={() =>
                      navigate("/projects/details", { state: { project: p } })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate("/projects/details", {
                          state: { project: p },
                        });
                      }
                    }}
                  >
                    <span
                      className={`project-emblem ${i === 0 ? "purple-emblem" : "teal-emblem"}`}
                    >
                      {i === 0 ? <FolderKanban size={17} /> : <BriefcaseIcon />}
                    </span>
                    <b>{p.name}</b>
                    <div
                      className={`project-progress ${i === 0 ? "purple-progress" : "teal-progress"}`}
                    >
                      <i style={{ width: `${progress}%` }} />
                    </div>
                    <small>
                      Tasks: {done} / {projectTasks.length}
                    </small>
                  </div>
                );
              })}
            {projects.filter(
              (p) =>
                p.status != "Done" &&
                (project === "All Projects" || p.name === project),
            ).length === 0 && (
              <p className="dashboard-empty">No active projects yet.</p>
            )}
          </div>
          <div className="dash-panel recent-files">
            <div className="dash-panel-title">
              <h2>Recent Files</h2>
              <NavLink to="/overview/files">View All</NavLink>
            </div>
            {files.map(([name, by, type, file]) => (
              <div className="recent-file" key={name}>
                <span className={"file-type " + type}>
                  {type === "pdf"
                    ? "PDF"
                    : type === "jsx"
                      ? "JSX"
                      : type === "sql"
                        ? "SQL"
                        : "DOC"}
                </span>
                <div className="recent-file-info">
                  <b>{name}</b>
                  <small>{by}</small>
                </div>
                <button
                  type="button"
                  className="recent-file-download"
                  aria-label={`Download ${name}`}
                  title={
                    file?.data
                      ? `Download ${name}: local file`
                      : "Original file is not available"
                  }
                  disabled={!file?.data}
                  onClick={() => file?.data && downloadStoredFile(file)}
                >
                  <Download size={16} />
                </button>
              </div>
            ))}
          </div>
        </section>
        <section className="dash-bottom">
          <div className="dash-panel tasks-panel">
            <div className="dash-panel-title">
              <h2>Tasks</h2>
              <NavLink to="/tasks">View All</NavLink>
            </div>
            {tasks
              .filter(
                (task) =>
                  project === "All Projects" || task.project === project,
              )
              .slice(0, 3)
              .map((task) => (
                <div className="dash-task" key={task.id}>
                  <div className="dash-task-head">
                    <span>{task.title}</span>
                    <b className={task.priority.toLowerCase()}>
                      {task.priority}
                    </b>
                  </div>
                  <div className="dash-task-sub">
                    <span>{task.status}</span>
                    <span>{task.progress}%</span>
                  </div>
                  <div className="dash-task-track">
                    <i style={{ width: `${task.progress}%` }} />
                  </div>
                </div>
              ))}
          </div>
          <div className="dash-panel teams-panel">
            <div className="dash-panel-title">
              <h2>Teams</h2>
              <label className="team-select-wrap">
                <select
                  value={selectedTeam}
                  onChange={(e) => setSelectedTeam(e.target.value)}
                  aria-label="Select team"
                >
                  {Object.keys(teams).map((teamName) => (
                    <option key={teamName}>{teamName}</option>
                  ))}
                </select>
                <ChevronDown size={13} />
              </label>
            </div>
            <div className="team-columns">
              <span>Name</span>
              <span>Tasks</span>
            </div>
            <small
              style={{
                display: "block",
                fontSize: 10,
                color: "#7b8492",
                marginBottom: 8,
              }}
            >
              Existing team task counts are demo data; Postman team counts were
              not supplied.
            </small>
            {team.map(([name, role, done, total, i]) => (
              <div className="team-row" key={name}>
                <img
                  src={`https://i.pravatar.cc/60?img=${[12, 47, 11, 32, 14, 53, 21, 22, 23, 24, 25, 26, 27][i % 13]}`}
                />
                <div className="team-info">
                  <div>
                    <span>{name}</span>
                    {role && <small>{role}</small>}
                  </div>
                  <i>
                    {total !== null && total > 0 && (
                      <b style={{ width: `${(done / total) * 100}%` }} />
                    )}
                  </i>
                </div>
                <span className="team-count">
                  {total === null ? "—" : `${done}/${total}`}
                </span>
              </div>
            ))}
          </div>
          <div className="dash-panel upcoming-panel">
            <div className="dash-panel-title">
              <h2>Up coming meetings</h2>
              <NavLink to="/meetings">View All</NavLink>
            </div>
            {meetings.length === 0 && (
              <p className="dashboard-empty">No upcoming meetings.</p>
            )}
            {meetings.map(([name, date, time, i, event]) => (
              <div className="dash-meeting" key={event.id || name}>
                <div className="meeting-title">
                  <span className="meeting-name">{name}</span>
                  <span className="meeting-date">
                    {date} <CalendarDays size={13} />
                  </span>
                </div>
                <div className="meeting-detail">
                  <div className="meeting-avatars">
                    {(event.participants || [])
                      .slice(0, 3)
                      .map((personId, index) => (
                        <img
                          key={personId}
                          src={`https://i.pravatar.cc/60?img=${personId || [12, 47, 11][index]}`}
                        />
                      ))}
                    <b>
                      {event.participants?.length
                        ? `+${Math.max(0, event.participants.length - 3)}`
                        : `${event.people || 0}`}
                    </b>
                  </div>
                  <span>{time}</span>
                </div>
              </div>
            ))}
          </div>
          <div
            className="dash-panel ask-panel"
            role="link"
            tabIndex={0}
            onClick={(e) => {
              if (!e.target.closest("textarea,button")) navigate("/ai");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate("/ai");
              }
            }}
          >
            <div className="dash-panel-title">
              <h2>Ask AI</h2>
            </div>
            <div className="ask-illustration">
              <span className="robot-face">♙</span>
              <small>AI</small>
            </div>
            <div className="ask-caption">ask me anything about...</div>
            <div className="ask-input">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="ask me anything about..."
              />
              <button
                aria-label="Open Collabspace AI"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/ai");
                }}
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </Shell>
  );
}

function downloadStoredFile(file) {
  if (!file?.data) return;
  const anchor = document.createElement("a");
  anchor.href = file.data;
  anchor.download = file.name;
  anchor.click();
}
function ClipboardIcon() {
  return <FileText size={18} />;
}

function BriefcaseIcon() {
  return <FolderKanban size={17} />;
}

export default Dashboard;
