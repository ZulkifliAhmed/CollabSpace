import "./ProjectDetails.css";
import "../tasks/Tasks.css";
import React, {useState} from "react";
import {NavLink, useLocation} from "react-router-dom";
import {ChevronDown, Briefcase, Calendar, CalendarDays, Check, Download, FileText, Plus} from "lucide-react";
import usePersistentState from "../../hooks/usePersistentState";
import initialTasks from "../../data/initialTasks";
import Shell from "../../components/Shell/Shell";
import {TasksBoard} from "../tasks/Tasks";
import {initialProjects, initialTeams, initialDashboardFiles} from "../../data/workspaceSeed";

function projectDueDateChart(tasks,range){
 const now=new Date();let labels=[],counts=[];
 if(range==="This Month"){const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();labels=Array.from({length:days},(_,index)=>String(index+1));counts=labels.map(day=>tasks.filter(task=>{if(!task.dueDate)return false;const date=new Date(`${task.dueDate}T00:00:00`);return date.getFullYear()===now.getFullYear()&&date.getMonth()===now.getMonth()&&date.getDate()===Number(day);}).length);}
 else {const year=range==="Last Year"?now.getFullYear()-1:now.getFullYear();labels=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];counts=labels.map((_,month)=>tasks.filter(task=>{if(!task.dueDate)return false;const date=new Date(`${task.dueDate}T00:00:00`);return date.getFullYear()===year&&date.getMonth()===month;}).length);}
 const max=Math.max(1,...counts);const points=counts.map((value,index)=>({x:labels.length===1?0:index/(labels.length-1)*780,y:190-(value/max)*175}));const line=points.length?`M ${points.map(point=>`${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" L ")}`:"";const fill=line?`${line} L 780 190 L 0 190 Z`:"";const labelIndices=range==="This Month"?[0,4,9,14,19,24,29].filter(index=>index<labels.length):[0,2,4,6,8,10];const axisLabels=labelIndices.map(index=>labels[index]);const hasData=counts.some(value=>value>0);const ticks=hasData?[max,Math.ceil(max*.75),Math.ceil(max*.5),Math.ceil(max*.25),0]:[0,0,0,0,0];return {line,fill,axisLabels,ticks,hasData};
}

function ProjectDetail(){
 const location=useLocation();
 const [projects]=usePersistentState("collabspace_projects",initialProjects);
 const [tasks]=usePersistentState("collabspace_tasks",initialTasks);
 const project=projects.find(item=>item.name===location.state?.project?.name)||location.state?.project||projects[0]||{name:"Project",start:"",deadline:"",priority:"Medium"};
 const projectTasks=tasks.filter(task=>task.project===project.name);
 const completed=projectTasks.filter(task=>task.status==="Completed Tasks").length;
 const progress=projectTasks.length?Math.round(completed/projectTasks.length*100):0;
 const [tab,setTab]=useState("Overview");
 const [range,setRange]=useState("This Year");
 const dueDateChart=projectDueDateChart(projectTasks,range);
 const projectGaugeAngle=180-progress*1.8;
 const projectNeedleX=95+50*Math.cos(projectGaugeAngle*Math.PI/180);
 const projectNeedleY=104-50*Math.sin(projectGaugeAngle*Math.PI/180);
 const [team,setTeam]=useState("UI/UX");
 const members=initialTeams[team]||initialTeams["UI/UX"];
 return <Shell><div className="alpha-page">
  <div className="alpha-topline"><div><div className="alpha-crumb"><NavLink to="/projects">Projects</NavLink><span>›</span><b>{project.name}</b></div><div className="alpha-title-row"><h1>{project.name}</h1><span className="alpha-complete">{progress}% Completed</span></div></div><div className="alpha-deadline"><span>DuE Date</span><div className="alpha-deadline-track"><i style={{width:`${progress}%`}}/></div><div><span>Start Date: &nbsp; {project.start || "Not set"}</span><span>Deadline: &nbsp; {project.deadline || "Not set"}</span></div></div></div>
  <div className="alpha-tabs">{["Overview","Tasks","Teams","Files"].map(t=><button key={t} className={tab===t?"selected":""} onClick={()=>setTab(t)}>{t}</button>)}</div>
  {tab==="Overview"?<div className="alpha-grid">
   <div className="alpha-main-col">
    <section className="alpha-card alpha-description"><h2>Description</h2><p>{project.description||"Organize project tasks, track progress, and coordinate team efforts."}</p></section>
    <section className="alpha-card alpha-chart-card"><div className="alpha-card-head"><h2>Project overview</h2><div><label><ChevronDown size={16}/><select><option>All Projects</option><option>Alpha</option></select></label><label><ChevronDown size={16}/><select value={range} onChange={e=>setRange(e.target.value)}><option>This Year</option><option>This Month</option><option>Last Year</option></select></label></div></div>
     <p className="alpha-chart-note">Task due-date records for this project · {range}</p><div className="alpha-chart"><div className="alpha-ylabels">{dueDateChart.ticks.map((tick,index)=><span key={index}>{tick}</span>)}</div><svg viewBox="0 0 780 205" preserveAspectRatio="none"><defs><linearGradient id="alphaArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#347bff" stopOpacity=".13"/><stop offset="1" stopColor="#347bff" stopOpacity="0"/></linearGradient></defs>{dueDateChart.hasData&&<><path d={dueDateChart.fill} fill="url(#alphaArea)"/><path d={dueDateChart.line} fill="none" stroke="#347bff" strokeWidth="2"/></>}</svg><div className="alpha-months">{dueDateChart.axisLabels.map((label,index)=><span key={`${label}-${index}`}>{label}</span>)}</div></div>{!dueDateChart.hasData&&<p className="alpha-chart-empty">No task due-date records for this range.</p>}
    </section>
    <section className="alpha-card alpha-product"><h2>Product Details</h2><div className="alpha-product-grid"><div className="alpha-detail"><span className="alpha-detail-icon blue"><Briefcase size={20}/></span><div><small>Project Type</small><b>Not specified</b></div></div><div className="alpha-detail"><span className="alpha-detail-icon pink"><Calendar size={20}/></span><div><small>Start Date</small><b>{project.start || "Not set"}</b></div></div><div className="alpha-detail"><span className="alpha-detail-icon orange"><CalendarDays size={20}/></span><div><small>Deadline</small><b>{project.deadline || "Not set"}</b></div></div><div className="alpha-detail"><span className="alpha-detail-icon red"><span>ⓘ</span></span><div><small>Priority</small><b>{project.priority||"Medium"}</b></div></div><div className="alpha-detail"><span className="alpha-detail-icon gray"><CheckCircleIcon/></span><div><small>Total Tasks</small><b>{projectTasks.length}</b></div></div></div></section>
   </div>
   <div className="alpha-side-col"><section className="alpha-card alpha-progress-card"><h2>Project&nbsp; Progress</h2><div className="alpha-gauge"><svg viewBox="0 0 190 125"><path d="M17 105 A78 78 0 0 1 173 105" fill="none" stroke="#e7e7e7" strokeWidth="8" strokeLinecap="round"/><path d="M17 105 A78 78 0 0 1 173 105" fill="none" stroke="#28282c" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${progress/100*245} 245`}/><path d={`M95 104 L${projectNeedleX} ${projectNeedleY}`} stroke="#28282c" strokeWidth="8" strokeLinecap="round"/><circle cx="95" cy="104" r="7" fill="#fff" stroke="#28282c" strokeWidth="2"/></svg></div><div className="alpha-progress-number">{progress}%</div><div className="alpha-progress-label">Project Completed</div><div className="alpha-progress-stats"><div><b>{projectTasks.filter(t=>t.status==="To-do").length}<span>/{projectTasks.length}</span></b><small><i className="gray-dot"/>Pending tasks</small></div><div><b>{projectTasks.filter(t=>t.status==="In Progress"||t.status==="In Review").length}<span>/{projectTasks.length}</span></b><small><i className="blue-dot"/>In progress tasks</small></div><div><b>{completed}<span>/{projectTasks.length}</span></b><small><i className="green-dot"/>Completed tasks</small></div></div></section>
    <section className="alpha-card alpha-team-card"><div className="alpha-team-head"><h2>Team Members</h2><label><select value={team} onChange={e=>setTeam(e.target.value)}>{Object.keys(initialTeams).map(name=><option key={name}>{name}</option>)}</select><ChevronDown size={13}/></label></div>{members.map(([name,role,done,total,img],i)=><div className="alpha-member" key={name}><div className="alpha-member-avatar"><img src={`https://i.pravatar.cc/80?img=${[12,47,11,32,14,53,21,22,23,24,25,26,27][img%13]}`} alt=""/>{i===0&&<span>✓</span>}</div><span>{name}</span>{role&&<small>{role}</small>}</div>)}</section>
   </div>
  </div>:tab==="Tasks"?<ProjectTasksView projectName={project.name}/>:tab==="Teams"?<ProjectTeamsView/>:<ProjectFilesView/>}
 </div></Shell>
}

function CheckCircleIcon(){return <Check size={21}/>}

function ProjectTasksView({projectName}){
 return <TasksBoard initialProject={projectName}/>;
}

function ProjectTeamsView(){
 const groups=Object.entries(initialTeams).map(([title,members],index)=>({title,color:["pink","purple","cyan","gray"][index%4],members}));
 return <div className="alpha-project-teams"><p style={{fontSize:12,color:"#7b8492",margin:"0 0 12px"}}>Existing team task counts are demo data; Postman team members have no task totals.</p>{groups.map((g,gi)=><section className="alpha-team-column" key={g.title}><header className={g.color}><span>{g.title}</span><small>{g.members.length} Members</small></header><div className="alpha-team-col-label"><span>Name</span><span>Tasks</span></div>{g.members.map(([name,role,done,total,img],i)=>{const taskDone=Number(done||0);const taskTotal=Number(total||0);const avatarIndex=Number(img)||0;return <div className="alpha-team-task-person" key={name}><img src={`https://i.pravatar.cc/60?img=${[12,47,11,32,14,53,21,22,23,24,25,26,27][avatarIndex%13]}`}/><div className="alpha-team-task-info"><span><b>{name}</b><small>{role||"Team Member"}</small></span><i>{total!==null&&taskTotal>0&&<b style={{width:`${taskDone/taskTotal*100}%`}}/>}</i></div><small className="alpha-team-task-count">{total===null?"—":`${taskDone}/${taskTotal}`}</small></div>})}</section>)}</div>
}

function ProjectFilesView(){
 const [uploaded,setUploaded]=usePersistentState("collabspace_project_files",[]);
 const sample=initialDashboardFiles.map(([name,by,type,file],index)=>({...file,id:file?.id||`seed-file-${index}`,name,by:by.replace("By ",""),size:file?.size||"Demo metadata",ago:file?.ago||"Sample",type,source:file?.source||"demo"}));
 const handleUpload=(e)=>{Array.from(e.target.files||[]).forEach(file=>{if(file.size>2*1024*1024){window.alert("Please upload files smaller than 2 MB so they can be saved in local storage.");return;}const reader=new FileReader();reader.onload=()=>{setUploaded(list=>[{id:Date.now()+Math.random(),name:file.name,by:"You",size:(file.size/1024/1024).toFixed(2)+" MB",ago:"Just now",data:reader.result},...list]);};reader.readAsDataURL(file);});e.target.value="";};
 const files=[...uploaded,...sample];
 return <div className="alpha-project-files"><h2>Recent Files</h2><div className="alpha-file-grid recent">{files.slice(0,3).map(f=><ProjectFileCard key={f.id} file={f}/>)}</div><div className="alpha-file-title"><h2>All Files</h2><label className="btn" style={{cursor:"pointer"}}>Upload File <Plus size={17}/><input type="file" multiple hidden onChange={handleUpload}/></label></div><div className="alpha-file-grid">{files.map(f=><ProjectFileCard key={f.id} file={f}/>)}</div></div>
}

function ProjectFileCard({file}){const download=()=>{if(!file.data)return;const link=document.createElement("a");link.href=file.data;link.download=file.name;link.click();};return <div className="alpha-file-card"><span className="pdf-mark"><FileText size={25}/></span><div><b>{file.name}</b><span>By {file.by}</span><small>{file.size} • {file.ago}</small></div><button aria-label="Download file" onClick={download} disabled={!file.data} title={!file.data?"Original file is not included":"Download file"}><Download size={20}/></button></div>}

export default ProjectDetail;
