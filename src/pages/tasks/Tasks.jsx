import "./Tasks.css";
import React, {useState,useEffect} from "react";
import {NavLink,useNavigate,useParams,useLocation} from "react-router-dom";
import {LayoutDashboard,FolderKanban,CheckSquare,CalendarDays,MessageCircle,BrainCircuit,ChartNoAxesCombined,Search,Bell,ChevronDown,Plus,MoreHorizontal,ArrowUpRight,Paperclip,Smile,Send,Users,Clock,FileText,Video,Play,Menu,X,Mic,Settings,LogOut,UserRound,Filter,Download,Calendar,Check,PanelRight,Image,Link as LinkIcon,Sparkles,Edit,Briefcase,CheckCircle2,FileDown,Mail,Phone,HelpCircle} from "lucide-react";
import usePersistentState from "../../hooks/usePersistentState";
import initialTasks from "../../data/initialTasks";
import Card from "../../components/Card/Card";
import Shell from "../../components/Shell/Shell";
import Title from "../../components/Title/Title";
import Button from "../../components/Button/Button";
import Stat from "../../components/Stat/Stat";
import { taskExample, postmanTaskSeed } from "../../data/postmanExamples/postmanData";
import { initialProjects } from "../../data/workspaceSeed";

function TasksBoard({initialProject = "All Projects", initialSearch = ""}){
 const [search,setSearch]=useState(initialSearch); const [project,setProject]=useState(initialProject); const [scope,setScope]=useState("My Task");

 const [projects]=usePersistentState("collabspace_projects",initialProjects);
 const [items,setItems]=usePersistentState("collabspace_tasks",initialTasks); const columns=[{title:"To-do",tone:"todo"},{title:"In Progress",tone:"progress"},{title:"In Review",tone:"review"},{title:"Completed Tasks",tone:"completed"}];
 const [taskModal,setTaskModal]=useState(null); const [deleteTarget,setDeleteTarget]=useState(null); const [formError,setFormError]=useState("");
 const openAddTask=(status)=>{setFormError("");setTaskModal({mode:"add",status,task:null});};
 const openEditTask=(task)=>{setFormError("");setTaskModal({mode:"edit",status:task.status,task});};
 const saveTask=(e)=>{
  e.preventDefault();const form=new FormData(e.currentTarget);
  const title=String(form.get("title")||"").trim();const desc=String(form.get("desc")||"").trim();
  const priority=String(form.get("priority")||"Medium");const taskProject=String(form.get("project")||project);
  const status=String(form.get("status")||taskModal.status);const progress=Math.max(0,Math.min(100,Number(form.get("progress")||0)));
  if(!title){setFormError("Please enter a task title.");return;}
  const normalizedProgress=status==="Completed Tasks"?100:status==="To-do"?0:status==="In Review"?Math.max(progress,75):Math.max(progress,25);
  if(taskModal.mode==="add")setItems(list=>[...list,{id:Date.now(),title,desc,priority,progress:normalizedProgress,status,project:taskProject,assignee:"Me"}]);
  else setItems(list=>list.map(t=>t.id===taskModal.task.id?{...t,title,desc,priority,progress:normalizedProgress,status,project:taskProject}:t));
  setTaskModal(null);
 };
 const moveTask=(task)=>{const order=columns.map(c=>c.title);const next=order[(order.indexOf(task.status)+1)%order.length];const progress=next==="Completed Tasks"?100:next==="To-do"?0:next==="In Review"?Math.max(task.progress||0,75):Math.max(task.progress||0,25);setItems(list=>list.map(t=>t.id===task.id?{...t,status:next,progress}:t));};
 const deleteTask=()=>{if(!deleteTarget)return;setItems(list=>list.filter(t=>t.id!==deleteTarget.id));setDeleteTarget(null);};
 return <div className="tasks-reference"><div className="tasks-reference-toolbar"><label className="tasks-reference-search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search"/></label><label className="tasks-reference-select"><select value={project} onChange={e=>setProject(e.target.value)}>{[...new Set(["All Projects",...projects.map(item=>item.name)])].map(name=><option key={name}>{name}</option>)}</select><ChevronDown size={16}/></label><label className="tasks-reference-select"><select value={scope} onChange={e=>setScope(e.target.value)}><option>My Task</option><option>All Tasks</option></select><ChevronDown size={16}/></label><button className="tasks-reference-create" onClick={()=>openAddTask("To-do")}>Create Task <Plus size={16}/></button></div><div className="tasks-reference-board">{columns.map(col=><section className={`tasks-reference-column ${col.tone}`} key={col.title}><header><b><i/>{col.title}</b><MoreHorizontal size={18}/></header><button className="tasks-reference-add" onClick={()=>openAddTask(col.title)}>Add Task <Plus size={15}/></button>{items.filter(t=>t.status===col.title&&t.title.toLowerCase().includes(search.toLowerCase())&&(project==="All Projects"||t.project===project)&&(scope==="All Tasks"||t.assignee==="Me")).map(task=><article className="tasks-reference-card" key={task.id}><div className="tasks-reference-card-top"><b>{task.title}</b><span className={task.priority.toLowerCase()}>{task.priority}</span></div><p>{task.desc}</p>{task.progress>0&&<><div className="tasks-card-progress-label"><span>Progress</span><span>{task.progress}%</span></div><div className="tasks-reference-progress"><i style={{width:task.progress+"%"}}/></div></>}<div className="tasks-reference-card-bottom"><div className="tasks-reference-avatars"><img src="https://i.pravatar.cc/40?img=12"/><img src="https://i.pravatar.cc/40?img=47"/></div><span><button type="button" onClick={()=>moveTask(task)} title="Move to next status">Move →</button><button type="button" onClick={()=>openEditTask(task)} title="Edit task">Edit</button><button type="button" onClick={()=>setDeleteTarget(task)} title="Delete task">×</button></span></div></article>)}</section>)}</div>
 {taskModal&&<div className="workspace-modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setTaskModal(null);}}>
  <section className="workspace-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
   <header><div><h2 id="task-modal-title">{taskModal.mode==="add"?"Create Task":"Edit Task"}</h2><p>Manage the task details and progress.</p></div><button type="button" className="workspace-modal-close" onClick={()=>setTaskModal(null)} aria-label="Close">×</button></header>
   <form onSubmit={saveTask}>
    <label>Task Title<input name="title" required maxLength="100" defaultValue={taskModal.task?.title||(taskModal.mode==="add"?taskExample.name:"" )} placeholder="Enter task title"/></label>
    <label>Description<textarea name="desc" rows="3" defaultValue={taskModal.task?.desc||(taskModal.mode==="add"?taskExample.description:"" )} placeholder="Add a description"/></label>
    <div className="workspace-modal-grid">
     <label>Priority<select name="priority" defaultValue={taskModal.task?.priority||(taskModal.mode==="add"?taskExample.priority:"Medium")}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>
     <label>Status<select name="status" defaultValue={taskModal.task?.status||(taskModal.mode==="add"?(taskExample.status==="Pending"?"To-do":taskExample.status):taskModal.status)}>{columns.map(col=><option key={col.title}>{col.title}</option>)}</select></label>
    </div>
    <div className="workspace-modal-grid">
     <label>Project<select name="project" defaultValue={taskModal.task?.project||(project==="All Projects"?(postmanTaskSeed?.project||projects[0]?.name):project)||"Alpha"}>{projects.map(item=><option key={item.name}>{item.name}</option>)}</select></label>
     <label>Progress (%)<input name="progress" type="number" min="0" max="100" defaultValue={taskModal.task?.progress??0}/></label>
    </div>
    {formError&&<p className="workspace-form-error" role="alert">{formError}</p>}
    <footer><button type="button" className="workspace-btn-secondary" onClick={()=>setTaskModal(null)}>Cancel</button><button type="submit" className="workspace-btn-primary">{taskModal.mode==="add"?"Create Task":"Save Changes"}</button></footer>
   </form>
  </section>
 </div>}
 {deleteTarget&&<div className="workspace-modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setDeleteTarget(null);}}>
  <section className="workspace-modal workspace-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-task-title">
   <header><div><h2 id="delete-task-title">Delete task?</h2><p>This will remove <b>{deleteTarget.title}</b> from your board.</p></div><button type="button" className="workspace-modal-close" onClick={()=>setDeleteTarget(null)} aria-label="Close">×</button></header>
   <footer><button type="button" className="workspace-btn-secondary" onClick={()=>setDeleteTarget(null)}>Cancel</button><button type="button" className="workspace-btn-danger" onClick={deleteTask}>Delete Task</button></footer>
  </section>
 </div>}
 </div>
}

function Tasks(){const location=useLocation();return <Shell><TasksBoard initialSearch={location.state?.searchTask || ""}/></Shell>}

export {TasksBoard};
export default Tasks;
