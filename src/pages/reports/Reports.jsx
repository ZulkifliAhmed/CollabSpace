import "./Reports.css";
import React, {useState,useEffect} from "react";
import {NavLink,useNavigate,useParams,useLocation} from "react-router-dom";
import {LayoutDashboard,FolderKanban,CheckSquare,CalendarDays,MessageCircle,BrainCircuit,ChartNoAxesCombined,Search,Bell,ChevronDown,Plus,MoreHorizontal,ArrowUpRight,Paperclip,Smile,Send,Users,Clock,FileText,Video,Play,Menu,X,Mic,Settings,LogOut,UserRound,Filter,Download,Calendar,Check,PanelRight,Image,Link as LinkIcon,Sparkles,Edit,Briefcase,CheckCircle2,FileDown,Mail,Phone,HelpCircle} from "lucide-react";
import usePersistentState from "../../hooks/usePersistentState";
import initialTasks from "../../data/initialTasks";
import {initialTeams,initialProjects} from "../../data/workspaceSeed";
import Card from "../../components/Card/Card";
import Shell from "../../components/Shell/Shell";
import Title from "../../components/Title/Title";
import Button from "../../components/Button/Button";
import Stat from "../../components/Stat/Stat";
import {ResponsiveContainer,AreaChart,Area,LineChart,Line,BarChart,Bar,XAxis,YAxis,Tooltip,CartesianGrid} from "recharts";

function Reports(){
 const [projects]=usePersistentState("collabspace_projects",initialProjects);
 const [tasks]=usePersistentState("collabspace_tasks",initialTasks);
 const [projectFilter,setProjectFilter]=useState("All Projects");
 const completedTasks=tasks.filter(t=>t.status==="Completed Tasks").length;
 const taskRate=tasks.length?Math.round(completedTasks/tasks.length*100):0;
 const selectedProject=projects.find(p=>p.name===projectFilter);
 const selectedProjectTasks=tasks.filter(t=>t.project===projectFilter);
 const selectedProjectCompletion=selectedProjectTasks.length?Math.round(selectedProjectTasks.filter(t=>t.status==="Completed Tasks").length/selectedProjectTasks.length*100):(selectedProject?.status==="Done"?100:0);
 const projectRate=projects.length?Math.round(projects.reduce((sum,project)=>{const projectTasks=tasks.filter(task=>task.project===project.name);return sum+(projectTasks.length?projectTasks.filter(task=>task.status==="Completed Tasks").length/projectTasks.length:(project.status==="Done"?1:0));},0)/projects.length*100):0;
 const assignedTasks=tasks.filter(task=>task.assignee||task.assignedUserId);
 const teamTaskTotals={done:assignedTasks.filter(task=>task.status==="Completed Tasks").length,total:assignedTasks.length};
 const teamRate=teamTaskTotals.total?Math.round(teamTaskTotals.done/teamTaskTotals.total*100):0;
 const [reportType,setReportType]=useState("");
 const [note,setNote]=useState("");
 const [startDate,setStartDate]=useState("");
 const [endDate,setEndDate]=useState("");
 const [activityPeriod,setActivityPeriod]=useState("Monthly");
 const [submitted,setSubmitted]=useState(false); const [reportHistory,setReportHistory]=usePersistentState("collabspace_reports",[]);
 const currentYear=new Date().getFullYear();
 const dueDateTasks=tasks.filter(task=>task.dueDate);
 const taskData=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((month,index)=>({n:month,v:dueDateTasks.filter(task=>{const date=new Date(`${task.dueDate}T00:00:00`);return date.getFullYear()===currentYear&&date.getMonth()===index;}).length}));
 const progressData=(projectFilter==="All Projects"?projects:[selectedProject].filter(Boolean)).map(project=>{const projectTasks=tasks.filter(task=>task.project===project.name);const percent=projectTasks.length?Math.round(projectTasks.filter(task=>task.status==="Completed Tasks").length/projectTasks.length*100):(project.status==="Done"?100:0);return {n:project.name,v:percent};});
 const now=new Date();const monday=new Date(now);monday.setHours(0,0,0,0);monday.setDate(monday.getDate()-((monday.getDay()+6)%7));
 const weeklyActivityData=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((name,index)=>({n:name,v:dueDateTasks.filter(task=>{const date=new Date(`${task.dueDate}T00:00:00`);return date>=monday&&date<=new Date(monday.getTime()+6*86400000)&&date.getDay()===(index+1)%7;}).length}));
 const monthlyActivityData=Array.from({length:5},(_,index)=>({n:`Week ${index+1}`,v:dueDateTasks.filter(task=>{const date=new Date(`${task.dueDate}T00:00:00`);return date.getFullYear()===now.getFullYear()&&date.getMonth()===now.getMonth()&&Math.ceil(date.getDate()/7)===index+1;}).length}));
 const yearlyActivityData=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((month,index)=>({n:month,v:dueDateTasks.filter(task=>{const date=new Date(`${task.dueDate}T00:00:00`);return date.getFullYear()===now.getFullYear()&&date.getMonth()===index;}).length}));
 const selectedActivityData=activityPeriod==="Weekly"?weeklyActivityData:activityPeriod==="Yearly"?yearlyActivityData:monthlyActivityData;
 function exportReports(){const rows=[["Report Type","Note","Start Date","End Date","Created At"],...reportHistory.map(r=>[r.type,r.note||"",r.startDate,r.endDate,r.createdAt])];const csv=rows.map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(",")).join("\n");const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="collabspace-reports.csv";a.click();URL.revokeObjectURL(url);}
 function submitReport(e){e.preventDefault();if(!reportType||!startDate||!endDate||endDate<startDate)return;setReportHistory(list=>[{id:Date.now(),type:reportType,note,startDate,endDate,createdAt:new Date().toLocaleString()},...list]);setSubmitted(true);}
 return <Shell><div className="reports-reference">
  <section className="reports-kpis">
   <div className="report-kpi"><h2>Task Completion Rate</h2><strong>{taskRate} %</strong><p>Calculated from saved tasks</p></div>
   <div className="report-kpi"><h2>Projects Completion Rate</h2><strong>{projectRate} %</strong><p>Calculated from project tasks</p></div>
   <div className="report-kpi"><h2>Assigned Task Completion Rate</h2><strong>{teamRate} %</strong><p>Assigned task completion</p></div>
  </section>
  <p style={{fontSize:12,color:"#7b8492",margin:"-8px 0 14px"}}>Rates and charts are calculated from saved local projects and tasks with date fields. Records without dates are excluded from date-based charts.</p>
  <section className="reports-charts">
   <Card className="report-chart-card"><h2>Tasks by Due Month</h2><div className="report-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={taskData} margin={{top:14,right:8,left:0,bottom:0}}><CartesianGrid stroke="#edf0f2" vertical={false}/><XAxis dataKey="n" tickLine={false} axisLine={false} tick={{fill:"#a0a0a0",fontSize:12}}/><YAxis domain={[0,"auto"]} tickLine={false} axisLine={false} tick={{fill:"#a0a0a0",fontSize:12}}/><Tooltip/><Bar dataKey="v" fill="#075bfa" radius={[5,5,0,0]} barSize={27}/></BarChart></ResponsiveContainer></div>{dueDateTasks.length===0&&<p style={{fontSize:12,color:"#7b8492"}}>No tasks with due dates to chart yet.</p>}</Card>
   <Card className="report-chart-card"><div className="report-chart-heading"><h2>Current Project Progress</h2><label><ChevronDown size={14}/><select value={projectFilter} onChange={e=>setProjectFilter(e.target.value)}><option>All Projects</option>{projects.map(p=><option key={p.name}>{p.name}</option>)}</select></label></div><p style={{fontSize:12,color:"#7b8492",margin:"0 0 8px"}}>{projectFilter==="All Projects"?`Current overall completion: ${projectRate}%`:`${projectFilter} current completion: ${selectedProjectCompletion}%`} · Calculated from current tasks.</p><div className="report-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={progressData} margin={{top:18,right:8,left:0,bottom:0}}><XAxis dataKey="n" tickLine={false} axisLine={false} tick={{fill:"#a0a0a0",fontSize:11}}/><YAxis domain={[0,100]} ticks={[0,20,40,60,80,100]} tickLine={false} axisLine={false} tick={{fill:"#a0a0a0",fontSize:11}}/><Tooltip/><Area dataKey="v" stroke="#b4efb6" strokeWidth={1} fill="#baf2bd" fillOpacity={.9}/></AreaChart></ResponsiveContainer></div>{progressData.length===0&&<p style={{fontSize:12,color:"#7b8492"}}>No project records to chart.</p>}</Card>
   <Card className="report-chart-card"><div className="report-chart-heading"><h2>Task Due-date Activity</h2><label><ChevronDown size={14}/><select value={activityPeriod} onChange={e=>setActivityPeriod(e.target.value)}><option>Monthly</option><option>Weekly</option><option>Yearly</option></select></label></div><div className="report-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={selectedActivityData} margin={{top:18,right:8,left:0,bottom:0}}><XAxis dataKey="n" tickLine={false} axisLine={false} tick={{fill:"#a0a0a0",fontSize:11}}/><YAxis domain={[0,"auto"]} tickLine={false} axisLine={false} tick={{fill:"#a0a0a0",fontSize:11}}/><Tooltip/><Line dataKey="v" stroke="#075bfa" strokeWidth={4} dot={false}/></LineChart></ResponsiveContainer></div>{selectedActivityData.every(item=>item.v===0)&&<p style={{fontSize:12,color:"#7b8492"}}>No due-date activity recorded for this period.</p>}</Card>
   <Card className="report-form-card"><div className="report-form-heading"><h2>Submit a detailed report</h2><span>Demo< Sparkles size={14}/></span></div><form onSubmit={submitReport}><select required value={reportType} onChange={e=>{setReportType(e.target.value);setSubmitted(false)}}><option value="">Select Report Type</option><option>Task Completion</option><option>Projects Progress</option><option>Teams Activity</option><option>Worker Activity</option></select><input value={note} onChange={e=>{setNote(e.target.value);setSubmitted(false)}} placeholder="Add Note"/><div className="report-date-row"><input type="date" aria-label="Start Date" value={startDate} onChange={e=>{setStartDate(e.target.value);setSubmitted(false)}}/><input type="date" aria-label="End Date" min={startDate||undefined} value={endDate} onChange={e=>{setEndDate(e.target.value);setSubmitted(false)}}/></div><div className="report-submit-row"><small>{submitted?"Report request saved.":""}</small><button className="btn" type="submit">Submit</button></div></form>{reportHistory.length>0&&<div style={{marginTop:18}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}><h3>Saved reports</h3><button type="button" onClick={exportReports} disabled={!reportHistory.length}>Export CSV</button></div>{reportHistory.map(report=><div key={report.id} style={{display:"flex",justifyContent:"space-between",gap:10,padding:"10px 0",borderBottom:"1px solid #eee",fontSize:13}}><span><b>{report.type}</b><br/>{report.startDate} – {report.endDate}</span><button type="button" onClick={()=>setReportHistory(list=>list.filter(item=>item.id!==report.id))}>Delete</button></div>)}</div>}</Card>
  </section>
 </div></Shell>
}

export default Reports;
