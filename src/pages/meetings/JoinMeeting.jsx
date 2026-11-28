import "./JoinMeeting.css";
import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Search, Calendar, Clock, FileText, Play } from "lucide-react";
import usePersistentState from "../../hooks/usePersistentState";
import Shell from "../../components/Shell/Shell";
import { meetingTranscriptExample, meetingSummaryExample } from "../../data/postmanExamples/postmanData";
import { postmanMeetingSeed } from "../../data/postmanExamples/postmanData";

const demoTranscript = [
  ["00:01", "Mohanad Wahib", "Good morning everyone. Thanks for joining on time. Today we’ll focus on reviewing the latest design updates and aligning on next steps.", 47],
  ["00:40", "Ahmed Hassan", "Morning. I went through the new homepage design, and overall it looks cleaner, but I think we still have some usability issues to address.", 12],
  ["01:23", "Omar Khaled", "I agree. The layout is better, but the call-to-action isn’t very clear, especially for first-time users.", 11],
  ["02:01", "Mohanad Wahib", "From a UX perspective, the sign-up flow also feels a bit long. Users might drop off before completing the form.", 47],
  ["04:48", "Mahmoud Ashraf", "That’s a good point. Do you think we should reduce the number of required fields in the first step?", 32],
  ["06:15", "Nadir Mustafa", "Good morning everyone. Let’s begin today’s meeting by reviewing the project timeline and assigning tasks for the next phase.", 15],
];

function formatDate(dateValue) {
  if (!dateValue) return "Date not set";
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateValue;
  return date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}
function formatTime(value) {
  if (!value) return "Time not set";
  const [hour, minute] = value.slice(0, 5).split(":").map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return value;
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

function JoinMeeting() {
  const location = useLocation();
  const meeting = location.state?.meeting || postmanMeetingSeed || {};
  const title = meeting.title || "Design Review";
  const date = meeting.date || meeting.meeting_date || "2025-12-12";
  const start = meeting.startTime || meeting.start_time || "10:00";
  const end = meeting.endTime || meeting.end_time || "10:30";
  const participants = meeting.participants || [];
  const transcript = meeting.id === "postman-meeting-example" || meeting.source === "postman-example"
    ? [["00:00", "Postman transcript example", meetingTranscriptExample.transcript || "No transcript example was provided.", 12]]
    : demoTranscript;
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("AI Summary");
  const [meetingNote, setMeetingNote] = usePersistentState("collabspace_meeting_note", "");
  const [comment, setComment] = useState("");
  const [comments, setComments] = usePersistentState("collabspace_meeting_comments", []);
  const [playing, setPlaying] = useState(false);
  const hasPostmanSummary = Boolean(meeting.id === "postman-meeting-example" || meeting.source === "postman-example");

  const openMeetingLink = () => {
    if (meeting.meetingLink || meeting.meeting_link) {
      window.open(meeting.meetingLink || meeting.meeting_link, "_blank", "noopener,noreferrer");
      return;
    }
    setPlaying((value) => !value);
  };

  return <Shell><div className="join-meeting-page"><div className="join-left">
    <div className="join-breadcrumb"><NavLink to="/meetings">Meetings</NavLink><span>›</span><b>{title}</b></div>
    <h1>{title}</h1>
    <div className="join-meta"><span className="join-project-icon"><FileText size={16}/></span><span>{meeting.projectId ? `Project #${meeting.projectId}` : "Project"}</span><div className="join-avatars">{participants.slice(0, 5).map((personId) => <img key={personId} src={`https://i.pravatar.cc/44?img=${personId}`} alt=""/>)}</div><span className="join-meta-icon"><Calendar size={16}/> {formatDate(date)}</span><span className="join-meta-icon"><Clock size={16}/> {formatTime(start)} - {formatTime(end)}</span></div>
    <div className="join-video"><img src="https://i.pravatar.cc/900?img=12" alt="Meeting preview"/><button className="join-play" onClick={openMeetingLink} aria-label={meeting.meetingLink || meeting.meeting_link ? "Open meeting link" : "Toggle video preview"}>{playing ? <span style={{ fontSize: 13, color: "white" }}>Preview only</span> : <Play fill="currentColor" size={30}/>}</button></div>
    <div className="join-tabs">{["AI Summary", "Note", "Comments"].map((tab) => <button key={tab} type="button" className={activeTab === tab ? "selected" : ""} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div>
    <section className="join-summary">{activeTab === "AI Summary" ? <><h2>AI Generate Summary</h2><h3>Key Points</h3>{hasPostmanSummary ? <><p>{meetingSummaryExample.summary || "No summary example was supplied."}</p><ul>{(meetingSummaryExample.decisions_made || []).map((decision, index) => <li key={index}>{decision}</li>)}</ul></> : <ul><li>The team reviewed the latest homepage design and agreed on the proposed layout.</li><li>Several usability improvements were suggested for the sign-up flow.</li><li>Final color decisions were postponed to the next meeting.</li><li>The design team was asked to update the wireframes based on feedback.</li><li>A follow-up review meeting was scheduled for next week.</li></ul>}</>:activeTab === "Note" ? <><h2>Meeting Notes</h2><textarea value={meetingNote} onChange={(event) => setMeetingNote(event.target.value)} placeholder="Write your meeting notes..." style={{ width: "100%", minHeight: 180, padding: 14, border: "1px solid #dce2ea", borderRadius: 12, font: "inherit" }}/><small>Notes are saved automatically on this device.</small></>: <><h2>Comments</h2><form onSubmit={(event) => {event.preventDefault();if(comment.trim()){setComments((list) => [{id:Date.now(),text:comment.trim(),time:new Date().toLocaleString()},...list]);setComment("");}}} style={{ display: "flex", gap: 8, marginBottom: 16 }}><input value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Add a comment..." style={{ flex: 1, minWidth: 0, padding: 11, border: "1px solid #dce2ea", borderRadius: 22 }}/><button className="btn" type="submit" disabled={!comment.trim()}>Send</button></form>{comments.map((item) => <article key={item.id} style={{ padding: "12px 0", borderBottom: "1px solid #eee" }}>{item.text}<small style={{ display: "block", color: "#888", marginTop: 5 }}>{item.time}</small></article>)}</>}</section>
  </div><aside className="join-transcripts"><div className="join-transcript-heading"><h2>Meeting Transcripts</h2><select aria-label="Language"><option>English</option></select></div><label className="join-transcript-search"><Search size={16}/><input placeholder="Search Transcript" value={search} onChange={(event) => setSearch(event.target.value)}/></label>{transcript.filter((row) => row[1].toLowerCase().includes(search.toLowerCase()) || row[2].toLowerCase().includes(search.toLowerCase())).map((row) => <article className="join-transcript-item" key={row[0]}><div className="join-transcript-person"><span className="transcript-time">{row[0]}</span><img src={`https://i.pravatar.cc/44?img=${row[3]}`} alt=""/><span>{row[1]}</span></div><p>{row[2]}</p></article>)}</aside></div></Shell>;
}

export default JoinMeeting;
