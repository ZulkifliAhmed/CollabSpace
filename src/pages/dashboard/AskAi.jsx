import "./AskAi.css";
import React, {useState,useEffect} from "react";
import {NavLink,useNavigate,useParams,useLocation} from "react-router-dom";
import {LayoutDashboard,FolderKanban,CheckSquare,CalendarDays,MessageCircle,BrainCircuit,ChartNoAxesCombined,Search,Bell,ChevronDown,Plus,MoreHorizontal,ArrowUpRight,Paperclip,Smile,Send,Users,Clock,FileText,Video,Play,Menu,X,Mic,Settings,LogOut,UserRound,Filter,Download,Calendar,Check,PanelRight,Image,Link as LinkIcon,Sparkles,Edit,Briefcase,CheckCircle2,FileDown,Mail,Phone,HelpCircle} from "lucide-react";
import usePersistentState from "../../hooks/usePersistentState";
import Card from "../../components/Card/Card";
import Shell from "../../components/Shell/Shell";
import Title from "../../components/Title/Title";
import Button from "../../components/Button/Button";
import Stat from "../../components/Stat/Stat";
import { aiQuestionExample } from "../../data/postmanExamples/postmanData";

function AskAI(){
 const [q,setQ]=useState(""); const [notice,setNotice]=useState(""); const [conversation,setConversation]=usePersistentState("collabspace_ai_conversation",[]);
 const submitPrompt=(e)=>{e.preventDefault();const prompt=q.trim();if(!prompt)return;setConversation(items=>[...items,{id:Date.now(),role:"user",text:prompt},{id:Date.now()+1,role:"assistant",text:"This demo workspace does not have an AI service connected yet. Your message has been saved locally."}]);setQ("");};
 return <Shell><div className="collabspace-ai-page"><h1>Collabspace AI</h1>{conversation.length===0?<div className="ai-empty-state"><div className="ai-sparkle-icon"><Sparkles size={32}/></div><h2>Hi There 👋</h2><p>Start chatting with Collabspace</p></div>:<div className="ai-empty-state" style={{maxHeight:360,overflowY:"auto",alignItems:"stretch",textAlign:"left",gap:12}}>{conversation.map(m=><div key={m.id} style={{padding:14,borderRadius:14,background:m.role==="user"?"#edf3ff":"#f4f5f7",color:"#20242b"}}><b>{m.role==="user"?"You":"Collabspace AI"}</b><p style={{margin:"7px 0 0"}}>{m.text}</p></div>)}<button type="button" className="btn secondary" onClick={()=>setConversation([])}>Clear conversation</button></div>}
 <form className="ai-composer" onSubmit={submitPrompt}>
 <input id="ai-file-input" type="file" hidden onChange={e=>{const file=e.target.files?.[0];if(file)setQ(v=>`${v}${v?"\n":""}[Attached: ${file.name}]`);e.target.value="";}}/><textarea value={q} onChange={e=>setQ(e.target.value)} placeholder={aiQuestionExample.query||"ask me anything about..."} aria-label="Ask Collabspace AI"/><div className="ai-composer-actions"><button type="button" className="ai-attach" aria-label="Attach file" onClick={()=>document.getElementById("ai-file-input")?.click()}><Plus size={21}/></button><div className="ai-submit-actions"><button type="button" className="ai-microphone" aria-label="Voice input" onClick={()=>setNotice("Voice input requires browser speech recognition support, which is not connected in this demo.")}><Mic size={20}/></button><button type="submit" className="ai-submit" disabled={!q.trim()}>Submit <Send size={19}/></button></div></div>{notice&&<p role="status" style={{fontSize:12,color:"#777"}}>{notice}</p>}</form></div></Shell>
}

export default AskAI;
