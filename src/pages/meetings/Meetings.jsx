import "./Meetings.css";
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import usePersistentState from "../../hooks/usePersistentState";
import Shell from "../../components/Shell/Shell";
import { meetingExample, postmanMeetingSeed, mergePostmanMeetingSeeds } from "../../data/postmanExamples/postmanData";
import { initialCalendarEvents } from "../../data/workspaceSeed";

const ROW_HEIGHT = 137;
const calendarRowHeight = typeof window !== "undefined" && window.innerWidth <= 650 ? 115 : ROW_HEIGHT;
const calendarEventHeight = typeof window !== "undefined" && window.innerWidth <= 650 ? 90 : 104;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];


function localDateString(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}
function getMonday(date) {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}
function parseTime(value) {
  if (!value) return null;
  const twentyFourHour = String(value).match(/^(\d{1,2}):(\d{2})/);
  if (twentyFourHour) return Number(twentyFourHour[1]) * 60 + Number(twentyFourHour[2]);
  const twelveHour = String(value).match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!twelveHour) return null;
  let hour = Number(twelveHour[1]) % 12;
  if (twelveHour[3].toUpperCase() === "PM") hour += 12;
  return hour * 60 + Number(twelveHour[2]);
}
function formatTime(minutes) {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}
function getLegacyDate(day, weekStart) {
  const dayNumber = Number.isFinite(Number(day)) ? Number(day) : 0;
  return localDateString(addDays(weekStart, Math.max(0, Math.min(4, dayNumber))));
}
function normalizeEvent(event, weekStart) {
  const date = event.date || event.meeting_date || getLegacyDate(event.day, weekStart);
  const startMinutes = parseTime(event.startTime) ?? parseTime(event.time) ?? (9 + (Number(event.row) || 0)) * 60;
  const endMinutes = parseTime(event.endTime) ?? (startMinutes + 30);
  const startTime = event.startTime || `${String(Math.floor(startMinutes / 60)).padStart(2, "0")}:${String(startMinutes % 60).padStart(2, "0")}`;
  const endTime = event.endTime || `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
  return {
    ...event,
    date,
    startTime,
    endTime,
    row: Number.isInteger(event.row) ? event.row : Math.max(0, Math.min(5, Math.floor((startMinutes - 9 * 60) / 60))),
    legacyPosition: event.legacyPosition ?? (!event.startTime && Number.isInteger(event.row)),
    time: event.time || `${formatTime(startMinutes)} - ${formatTime(endMinutes)}`,
    people: event.people ?? (event.participants?.length || 0),
  };
}
function dateLabel(date) { return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }
function monthRangeLabel(dates) {
  if (!dates.length) return "Calendar";
  const first = dates[0];
  const last = dates[dates.length - 1];
  const firstMonth = first.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const lastMonth = last.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  if (firstMonth === lastMonth) return firstMonth;
  return `${first.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${last.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
}

function Meetings() {
  const navigate = useNavigate();
  const [week, setWeek] = useState(() => {
    if (!postmanMeetingSeed?.date) return 0;
    const todayMonday = getMonday(new Date());
    const exampleMonday = getMonday(new Date(`${postmanMeetingSeed.date}T00:00:00`));
    return Math.round((exampleMonday.getTime() - todayMonday.getTime()) / (7 * 24 * 60 * 60 * 1000));
  });
  const [view, setView] = useState("This Week");
  const [showAdd, setShowAdd] = useState(false);
  const [meetingName, setMeetingName] = useState("");
  const [meetingDescription, setMeetingDescription] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [meetingProjectId, setMeetingProjectId] = useState("");
  const [meetingParticipants, setMeetingParticipants] = useState("");
  const [meetingDate, setMeetingDate] = useState(() => localDateString(new Date()));
  const [meetingTime, setMeetingTime] = useState((meetingExample.start_time || "14:00:00").slice(0, 5));
  const [meetingDuration, setMeetingDuration] = useState(() => {
    const start = parseTime(meetingExample.start_time);
    const end = parseTime(meetingExample.end_time);
    return String(Math.max(15, (end ?? (start + 30)) - (start ?? 0)));
  });
  const [added, setAdded] = usePersistentState("collabspace_meetings", initialCalendarEvents);

  const today = new Date();
  const monday = getMonday(today);
  const weekStart = addDays(monday, week * 7);
  const visibleDates = useMemo(() => {
    if (view === "Day") return [addDays(today, week * 7)];
    return WEEKDAYS.map((_, index) => addDays(weekStart, index));
  }, [view, week, today.getDate(), today.getMonth(), today.getFullYear()]);
  const normalizedEvents = useMemo(() => added.map((event) => normalizeEvent(event, monday)), [added, monday.getDate(), monday.getMonth(), monday.getFullYear()]);

  useEffect(() => {
    setAdded((current) => {
      const next = mergePostmanMeetingSeeds(current);
      return next.some((event) => !event.date && !event.meeting_date)
        ? next.map((event) => normalizeEvent(event, monday))
        : next;
    });
  }, [monday.getDate(), monday.getMonth(), monday.getFullYear(), setAdded]);

  const eventsByDate = (date) => normalizedEvents.filter((event) => event.date === localDateString(date));
  const monthLabel = monthRangeLabel(visibleDates);
  const dateIsToday = (date) => localDateString(date) === localDateString(today);
  const displayDays = visibleDates.map((date) => ({ date, label: view === "Day" ? dateLabel(date) : WEEKDAYS[date.getDay() === 0 ? 6 : date.getDay() - 1] }));

  const openAdd = () => {
    setMeetingName("");
    setMeetingDescription("");
    setMeetingLink("");
    setMeetingProjectId("");
    setMeetingParticipants("");
    setMeetingDate(localDateString(today));
    setMeetingTime((meetingExample.start_time || "14:00:00").slice(0, 5));
    setMeetingDuration(String(Math.max(15, (parseTime(meetingExample.end_time) ?? 15 * 60) - (parseTime(meetingExample.start_time) ?? 14 * 60))));
    setShowAdd(true);
  };

  const saveMeeting = (event) => {
    event.preventDefault();
    const title = meetingName.trim();
    if (!title) return;
    const startMinutes = parseTime(meetingTime) ?? 14 * 60;
    const endMinutes = startMinutes + Number(meetingDuration);
    const startHour = Math.floor(startMinutes / 60);
    const startMinute = startMinutes % 60;
    const endHour = Math.floor(endMinutes / 60) % 24;
    const endMinute = endMinutes % 60;
    const eventDate = new Date(`${meetingDate}T00:00:00`);
    setAdded((current) => [...current, {
      id: `local-meeting-${Date.now()}`,
      title,
      description: meetingDescription.trim(),
      date: meetingDate,
      startTime: `${String(startHour).padStart(2, "0")}:${String(startMinute).padStart(2, "0")}`,
      endTime: `${String(endHour).padStart(2, "0")}:${String(endMinute).padStart(2, "0")}`,
      meetingLink: meetingLink.trim(),
      projectId: meetingProjectId.trim() ? Number(meetingProjectId) : null,
      participants: meetingParticipants.split(",").map((value) => Number(value.trim())).filter((value) => Number.isInteger(value) && value > 0),
      people: meetingParticipants.split(",").map((value) => Number(value.trim())).filter((value) => Number.isInteger(value) && value > 0).length,
      row: Math.max(0, Math.min(5, Math.floor((startMinutes - 9 * 60) / 60))),
      time: `${formatTime(startMinutes)} - ${formatTime(endMinutes)}`,
      source: "local",
    }]);
    setWeek(Math.round((getMonday(eventDate).getTime() - monday.getTime()) / (7 * 24 * 60 * 60 * 1000)));
    setView("This Week");
    setShowAdd(false);
  };

  return <Shell><div className="meetings-reference">
    <div className="meetings-title"><h1>Meetings</h1><button className="meetings-add" onClick={openAdd}>Add Meeting <Plus size={17}/></button></div>
    <div className="meetings-toolbar"><div className="meetings-month"><button aria-label="Previous week" onClick={() => setWeek((value) => value - 1)}>‹</button><b>{monthLabel}</b><button aria-label="Next week" onClick={() => setWeek((value) => value + 1)}>›</button></div><div className="meetings-toolbar-actions"><select value={view} onChange={(event) => setView(event.target.value)}><option>This Week</option><option>Week</option><option>Day</option></select></div></div>
    <div className="meetings-calendar">
      <div className="meetings-day-head" style={{ gridTemplateColumns: `16.8% repeat(${displayDays.length}, minmax(0, 1fr))` }}><div className="meetings-time-head">Time</div>{displayDays.map(({ date, label }) => <div className={dateIsToday(date) ? "today" : ""} key={localDateString(date)}><span>{label}</span><b>{date.getDate()}</b></div>)}</div>
      <div className="meetings-body" style={{ gridTemplateColumns: `16.8% repeat(${displayDays.length}, minmax(0, 1fr))` }}>
        <div className="meetings-time-col">{[9, 10, 11, 12, 13, 14, 15, 16].map((hour) => <div key={hour}>{hour}:00</div>)}</div>
        {displayDays.map(({ date }) => <div className={`meetings-day-col ${dateIsToday(date) ? "today" : ""}`} key={localDateString(date)}>
          {[9, 10, 11, 12, 13, 14, 15, 16].map((hour) => <div className="meetings-cell" key={hour}/>)}
          {eventsByDate(date).map((meeting) => {
            const start = parseTime(meeting.startTime) ?? 9 * 60;
            const maxTop = 8 * calendarRowHeight - calendarEventHeight;
            const top = meeting.legacyPosition ? Math.max(10, Math.min(maxTop, meeting.row * calendarRowHeight + (calendarRowHeight === 115 ? 45 : 54))) : Math.max(10, Math.min(maxTop, (start - 9 * 60) / 60 * calendarRowHeight + 18));
            const participants = (meeting.participants || []).slice(0, 3);
            return <article className="meetings-event" key={meeting.id || `${meeting.title}-${meeting.date}`} style={{ top: `${top}px` }}>
              <b title={meeting.title}>{meeting.title}</b><small>{meeting.time}</small>
              <div className="meetings-event-bottom"><div className="meetings-avatars">{participants.length ? participants.map((personId) => <img key={personId} src={`https://i.pravatar.cc/44?img=${personId}`} alt=""/>) : <span>{meeting.people || 0}</span>}</div><button type="button" onClick={() => navigate("/join-meeting", { state: { meeting } })}>Join <Plus size={14}/></button>{meeting.id && !String(meeting.id).startsWith("seed-") && <button type="button" aria-label="Delete meeting" onClick={() => setAdded((list) => list.filter((item) => item.id !== meeting.id))}>×</button>}</div>
            </article>;
          })}
        </div>)}
      </div>
    </div>
    {showAdd && <div className="meeting-modal-backdrop" onClick={() => setShowAdd(false)}><form className="meeting-modal" onClick={(event) => event.stopPropagation()} onSubmit={saveMeeting}><button type="button" className="meeting-modal-close" onClick={() => setShowAdd(false)}>×</button><h2>Add Meeting</h2><label>Meeting name<input value={meetingName} onChange={(event) => setMeetingName(event.target.value)} placeholder={meetingExample.title || "Enter meeting name"} required/></label><label>Description<textarea value={meetingDescription} onChange={(event) => setMeetingDescription(event.target.value)} rows={3} placeholder={meetingExample.description || "Meeting description"}/></label><label>Meeting link<input type="url" value={meetingLink} onChange={(event) => setMeetingLink(event.target.value)} placeholder={meetingExample.meeting_link || "https://"}/></label><label>Project ID<input type="number" min="1" value={meetingProjectId} onChange={(event) => setMeetingProjectId(event.target.value)} placeholder={meetingExample.project_id ? String(meetingExample.project_id) : "Optional"}/></label><label>Participant IDs<input value={meetingParticipants} onChange={(event) => setMeetingParticipants(event.target.value)} placeholder={(meetingExample.participants || []).join(", ") || "Comma-separated IDs"}/></label><label>Date<input type="date" value={meetingDate} onChange={(event) => setMeetingDate(event.target.value)} required/></label><label>Start time<input type="time" value={meetingTime} onChange={(event) => setMeetingTime(event.target.value)} required/></label><label>Duration<select value={meetingDuration} onChange={(event) => setMeetingDuration(event.target.value)}><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">1 hour</option><option value="90">90 minutes</option><option value="120">2 hours</option></select></label><div className="meeting-modal-actions"><button type="button" onClick={() => setShowAdd(false)}>Cancel</button><button type="submit">Add Meeting</button></div></form></div>}
  </div></Shell>;
}

export default Meetings;
