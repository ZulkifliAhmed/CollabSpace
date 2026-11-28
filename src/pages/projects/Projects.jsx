import "./Projects.css";
import React, {useState,useEffect} from "react";
import {NavLink} from "react-router-dom";
import {LayoutDashboard,FolderKanban,CheckSquare,CalendarDays,MessageCircle,BrainCircuit,ChartNoAxesCombined,Search,Bell,ChevronDown,Plus,MoreHorizontal,ArrowUpRight,Paperclip,Smile,Send,Users,Clock,FileText,Video,Play,Menu,X,Mic,Settings,LogOut,UserRound,Filter,Download,Calendar,Check,PanelRight,Image,Link as LinkIcon,Sparkles,Edit,Briefcase,CheckCircle2,FileDown,Mail,Phone,HelpCircle} from "lucide-react";
import usePersistentState from "../../hooks/usePersistentState";
import Card from "../../components/Card/Card";
import Shell from "../../components/Shell/Shell";
import Title from "../../components/Title/Title";
import Button from "../../components/Button/Button";
import Stat from "../../components/Stat/Stat";
import { projectExample } from "../../data/postmanExamples/postmanData";
import { initialProjects } from "../../data/workspaceSeed";
import initialTasks from "../../data/initialTasks";

function ProjectMini({name,color,progress}){return <div className="project-mini"><span className={"project-dot "+color}/><div className="grow"><b>{name}</b><div className="progress"><i style={{width:progress}}/></div></div><small>{progress}</small></div>}

function Person({name,i,role}){return <div className="person"><img src={`https://i.pravatar.cc/80?img=${[12,47,11,32][i%4]}`}/><div><b>{name}</b><small>{role}</small></div><span className="online"/></div>}

function Projects(){
 const [query,setQuery]=useState(""); const [status,setStatus]=useState("All Projects"); const [sort,setSort]=useState("Newest");
 const [projects,setProjects]=usePersistentState("collabspace_projects",initialProjects);
 const [projectTasks,setProjectTasks]=usePersistentState("collabspace_tasks",initialTasks);
 const [projectModal,setProjectModal]=useState(null);
 const [deleteTarget,setDeleteTarget]=useState(null);
 const [formError,setFormError]=useState("");
 const openAddProject=()=>{setFormError("");setProjectModal({mode:"add",project:null});};
 const openEditProject=(project)=>{setFormError("");setProjectModal({mode:"edit",project});};
 const saveProject=(e)=>{
  e.preventDefault();
  const form=new FormData(e.currentTarget);
  const name=String(form.get("name")||"").trim();
  const deadline=String(form.get("deadline")||"");
  const priority=String(form.get("priority")||"Medium");
  if(!name){setFormError("Please enter a project name.");return;}
  const duplicate=projects.some(item=>item.name.toLowerCase()===name.toLowerCase()&&item.name!==projectModal.project?.name);
  if(duplicate){setFormError("A project with this name already exists.");return;}
  if(projectModal.mode==="add"){
   setProjects(items=>[{name,start:projectExample.start_date||new Date().toISOString().slice(0,10),deadline,status:"active",files:0,priority,color:"violet",people:[],description:projectExample.description||""},...items]);
  }else{
   const oldName=projectModal.project.name;
   setProjects(items=>items.map(item=>item.name===oldName?{...item,name,deadline,priority}:item));
   if(oldName!==name)setProjectTasks(items=>items.map(task=>task.project===oldName?{...task,project:name}:task));
  }
  setProjectModal(null);
 };
 const deleteProject=()=>{if(!deleteTarget)return;setProjects(items=>items.filter(item=>item.name!==deleteTarget.name));setProjectTasks(items=>items.filter(task=>task.project!==deleteTarget.name));setDeleteTarget(null);};
 const filtered=projects.filter(p=>p.name.toLowerCase().includes(query.toLowerCase())&&(status==="All Projects"||p.status.toLowerCase()===status.toLowerCase())).sort((a,b)=>sort==="Newest"?b.start.localeCompare(a.start):a.start.localeCompare(b.start));
 return <Shell><div className="projects-exact"><div className="projects-heading"><h1>All Projects</h1><button className="projects-add" onClick={openAddProject}><span>Add Project</span><Plus size={16}/></button></div>
 <div className="projects-toolbar"><label className="projects-search"><Search size={18}/><input placeholder="Search" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="projects-filters"><label><select value={status} onChange={e=>setStatus(e.target.value)}><option>All Projects</option><option>active</option><option>Done</option></select><ChevronDown size={16}/></label><label><select value={sort} onChange={e=>setSort(e.target.value)}><option>Newest</option><option>Oldest</option></select><ChevronDown size={16}/></label></div></div>
 <div className="projects-table-wrap"><table className="projects-table"><colgroup>{Array.from({length:7},(_,i)=><col key={i} style={{width:i===6?"16%":"14%"}}/>)}</colgroup><thead><tr><th>Project Name</th><th>Start Date</th><th>Deadline</th><th>Status</th><th>Files</th><th>Members</th><th>Priority</th></tr></thead><tbody>{filtered.map(p=><tr key={p.name}><td><NavLink to="/projects/details" state={{ project: p }} className="projects-name"><span className={`projects-symbol ${p.color}`}><FileText size={17}/></span>{p.name}</NavLink></td><td>{p.start}</td><td>{p.deadline}</td><td><select aria-label={`Status for ${p.name}`} value={p.status} onChange={e=>setProjects(items=>items.map(x=>x.name===p.name?{...x,status:e.target.value}:x))}><option value="active">active</option><option value="Done">Done</option></select></td><td><span className="projects-files"><FileText size={16}/>{p.files} Files</span></td><td><div className="projects-avatars">{p.people.map((n,i)=><img key={i} src={`https://i.pravatar.cc/48?img=${n}`} alt=""/>)}</div></td><td><span className={`projects-priority ${p.priority.toLowerCase()}`}>{p.priority}</span><div className="project-row-actions"><button type="button" onClick={()=>openEditProject(p)}>Edit</button><button type="button" onClick={()=>setDeleteTarget(p)}>Delete</button></div></td></tr>)}</tbody></table>{filtered.length===0&&<div className="projects-empty">No projects found</div>}</div>
 {projectModal&&<div className="workspace-modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setProjectModal(null);}}>
  <section className="workspace-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
   <header><div><h2 id="project-modal-title">{projectModal.mode==="add"?"Add Project":"Edit Project"}</h2><p>Enter the project details below.</p></div><button type="button" className="workspace-modal-close" onClick={()=>setProjectModal(null)} aria-label="Close">×</button></header>
   <form onSubmit={saveProject}>
    <label>Project Name<input name="name" required maxLength="60" defaultValue={projectModal.project?.name||(projectModal.mode==="add"?projectExample.name:"" )} placeholder="Enter project name"/></label>
    <label>Deadline<input name="deadline" type="date" defaultValue={projectModal.project?.deadline||(projectModal.mode==="add"?projectExample.deadline:"" )}/></label>
    <label>Priority<select name="priority" defaultValue={projectModal.project?.priority||(projectModal.mode==="add"?projectExample.priority:"Medium")}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>
    {formError&&<p className="workspace-form-error" role="alert">{formError}</p>}
    <footer><button type="button" className="workspace-btn-secondary" onClick={()=>setProjectModal(null)}>Cancel</button><button type="submit" className="workspace-btn-primary">{projectModal.mode==="add"?"Create Project":"Save Changes"}</button></footer>
   </form>
  </section>
 </div>}
 {deleteTarget&&<div className="workspace-modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setDeleteTarget(null);}}>
  <section className="workspace-modal workspace-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-project-title">
   <header><div><h2 id="delete-project-title">Delete project?</h2><p>This will delete <b>{deleteTarget.name}</b> and its associated tasks.</p></div><button type="button" className="workspace-modal-close" onClick={()=>setDeleteTarget(null)} aria-label="Close">×</button></header>
   <footer><button type="button" className="workspace-btn-secondary" onClick={()=>setDeleteTarget(null)}>Cancel</button><button type="button" className="workspace-btn-danger" onClick={deleteProject}>Delete Project</button></footer>
  </section>
 </div>}
 </div></Shell>
}

export default Projects;
