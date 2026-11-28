import "./Chats.css";
import React, { useMemo, useRef, useState } from "react";
import { Search, Phone, Video, MoreVertical, Paperclip, Send, X, Users, Maximize2 } from "lucide-react";
import usePersistentState from "../../hooks/usePersistentState";
import Shell from "../../components/Shell/Shell";
import { chatMessageExample } from "../../data/postmanExamples/postmanData";

const people = [
  { name: "Mohamed Ahmed", preview: "Yes, we can do this and e..", time: "5:22 pm", img: 12, role: "Senior UI/UX", last: "Yes, we can do this and edit screen" },
  { name: "Salah Ali", preview: "Please try and do this and e..", time: "7:22 pm", img: 47, role: "Frontend Developer", last: "You should do it early" },
  { name: "Ramzy Khaled", preview: "I don’t know and e..", time: "5:22 pm", img: 11, role: "Product Designer", last: "I don’t know and explain it" },
  { name: "Sohaib Rady", preview: "Please call me later", time: "5:22 pm", img: 33, role: "Backend Developer", last: "Please call me later" },
  { name: "Mohamed Ahmed", preview: "Yes, we can do this and e..", time: "5:22 pm", img: 12, role: "Senior UI/UX", last: "Yes, we can do this and edit screen" },
  { name: "Sohaib Rady", preview: "Please call me later", time: "5:22 pm", img: 33, role: "Backend Developer", last: "Please call me later" },
  { name: "Ramzy Khaled", preview: "I don’t know and e..", time: "5:22 pm", img: 11, role: "Product Designer", last: "I don’t know and explain it" },
];

const channels = [
  { name: "UI Dashboard Project", channel: "Public Channel", img: 12, preview: "We need to improve performance" },
  { name: "Frontend Team Channel", channel: "Frontend Team Channel", img: 47, preview: "We need to improve performance" },
  { name: "Backend Team Channel", channel: "Backend Team Channel", img: 11, preview: "We need to improve performance" },
  { name: "UI/UX Team Channel", channel: "UI/UX Team Channel", img: 33, preview: "We need to improve performance" },
  { name: "Pet website Project", channel: "Public Channel", img: 12, preview: "We need to improve performance" },
  { name: "SAAS UI/UX Project", channel: "Public Channel", img: 47, preview: "We need to improve performance" },
  { name: "Food delivery Project", channel: "UI/UX Team Channel", img: 11, preview: "We need to improve performance" },
  { name: "Hotels booking Project", channel: "Marketing Team Channel", img: 33, preview: "We need to improve performance" },
  { name: "Events website Project", channel: "Public Channel", img: 12, preview: "We need to improve performance" },
];

const initialThread = {
  "Mohamed Ahmed": [
    { id: "m1", text: "Yes, we can do this and edit screen", time: "5:22 pm", mine: false },
    { id: "m2", text: "You should do it early", time: "5:24 pm", mine: true },
    { id: "m3", text: "I edit it and now you can see it", time: "5:25 pm", mine: false, screen: true },
  ],
  "Salah Ali": [{ id: "s1", text: "You should do it early", time: "7:22 pm", mine: false }],
  "Ramzy Khaled": [{ id: "r1", text: "I don’t know and explain it", time: "5:22 pm", mine: false }],
  "Sohaib Rady": [{ id: "sr1", text: "Please call me later", time: "5:22 pm", mine: false }],
  "UI Dashboard Project": [
    { id: "p1", text: "Yes, we can do this and edit screen", time: "5:22 pm", mine: false, author: "Mohamed Ahmed", img: 12 },
    { id: "p2", text: "You should do it early", time: "5:23 pm", mine: false, author: "Salah Ali", img: 47 },
    { id: "p3", text: "I edit it and now you can see it", time: "5:24 pm", mine: false, author: "Mohamed Ahmed", img: 12, screen: true },
    ...(chatMessageExample.message ? [{ id: "postman-example-message", text: chatMessageExample.message, time: "5:25 pm", mine: false, author: "Ahmed", img: 12 }] : []),
  ],
};

function Chats() {
  const [active, setActive] = useState(null);
  const [search, setSearch] = useState("");
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [draft, setDraft] = useState("");
  const [modal, setModal] = useState(false);
  const [messageSearch, setMessageSearch] = useState("");
  const [showMessageSearch, setShowMessageSearch] = useState(false);
  const [callNotice, setCallNotice] = useState("");
  const attachmentRef = useRef(null);
  const [threads, setThreads] = usePersistentState("collabspace_chats_threads", initialThread);
  const isChannel = channels.some((c) => c.name === active);
  const activePerson = people.find((p) => p.name === active);
  const activeChannel = channels.find((c) => c.name === active);
  const filteredPeople = people.filter((p) => `${p.name} ${p.preview}`.toLowerCase().includes(search.toLowerCase()));
  const filteredChannels = channels.filter((c) => `${c.name} ${c.channel} ${c.preview}`.toLowerCase().includes(search.toLowerCase()));
  const conversation = active ? (threads[active] || []) : [];
  const visibleConversation = useMemo(() => conversation.filter((msg) => msg.text.toLowerCase().includes(messageSearch.toLowerCase())), [conversation, messageSearch]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    const item = { id: Date.now(), text: draft.trim(), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), mine: true };
    setThreads((old) => ({ ...old, [active]: [...(old[active] || []), item] }));
    setDraft("");
  };
  const attachFile = (event) => {
    const file = event.target.files?.[0];
    if (!file || !active) return;
    if (file.size > 1024 * 1024) { setCallNotice("Choose a file smaller than 1 MB for local storage."); event.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => setThreads((old) => ({ ...old, [active]: [...(old[active] || []), { id: Date.now(), text: `📎 ${file.name}`, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), mine: true, attachment: reader.result, fileName: file.name }] }));
    reader.readAsDataURL(file);
    event.target.value = "";
  };
  const openChat = (name) => { setActive(name); setModal(false); };
  const composer = (className = "") => <form className={`chats-compose ${className}`} onSubmit={sendMessage}>
    <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a message" aria-label="Write a message" />
    <button className="chats-attach" type="button" aria-label="Attach file" onClick={() => attachmentRef.current?.click()}><Paperclip size={21}/></button>
    <button className="chats-send" type="submit" aria-label="Send message" disabled={!draft.trim()}><Send size={21}/></button>
  </form>;
  const messageList = (modalMode = false) => <div className={`chats-message-list ${modalMode ? "modal-messages" : ""}`}>
    {visibleConversation.map((msg) => <div className={`chats-message-row ${msg.mine ? "mine" : "theirs"}`} key={msg.id}>
      {!msg.mine && <img className="chats-message-avatar" src={`https://i.pravatar.cc/100?img=${msg.img || activePerson?.img || activeChannel?.img || 12}`} alt=""/>}
      <div className="chats-message-bubble">
        {!msg.mine && <small className="chats-message-author">{msg.author || active}</small>}
        <p>{msg.text}</p>
        {msg.attachment && <a href={msg.attachment} download={msg.fileName}>Download attachment</a>}
        {msg.screen && <button className="screen-edit-link" type="button" onClick={() => setModal(true)}>#Screen edit</button>}
        <small className="chats-message-time">{msg.time}</small>
      </div>
    </div>)}
  </div>;

  return <Shell>
    <div className="chats-reference-layout">
      <aside className="chats-reference-sidebar">
        <div className="chats-reference-title"><h1>Chats</h1><button type="button" aria-label="Search chats" onClick={() => setShowChatSearch(v => !v)}><Search size={27}/></button></div>
        <h2 className="inbox-heading">inbox</h2>
        {showChatSearch && <label className="chats-sidebar-search chats-sidebar-search-visible"><Search size={15}/><input autoFocus placeholder="Search chats" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search chats"/><button type="button" aria-label="Close chat search" onClick={() => {setShowChatSearch(false);setSearch("");}}>×</button></label>}
        <h2 className="project-chats-heading">Project Chats</h2>
        <h2 className="recent-heading">Recent</h2>
        <div className="project-chat-list">
          {filteredChannels.map((channel) => <button className={`project-chat-item ${active === channel.name ? "selected" : ""}`} key={channel.name} onClick={() => openChat(channel.name)}>
            <span className="project-chat-name">{channel.name}</span><small>5:22 pm</small><span className="project-chat-channel">{channel.channel}</span><span className="project-chat-preview"><img src={`https://i.pravatar.cc/40?img=${channel.img}`} alt=""/>{channel.preview}</span>
          </button>)}
        </div>
        <div className="recent-chat-list">
          {filteredPeople.map((person, index) => <button className={`recent-chat-item ${active === person.name ? "selected" : ""}`} key={`${person.name}-${index}`} onClick={() => openChat(person.name)}>
            <img className="recent-avatar" src={`https://i.pravatar.cc/100?img=${person.img}`} alt=""/><span className="recent-chat-copy"><b>{person.name}</b><small>{person.preview}</small></span><small className="recent-chat-time">{person.time}</small>
          </button>)}
        </div>
      </aside>
      <section className={`chats-reference-conversation ${active ? "has-active" : ""}`}>
        {!active ? <div className="chats-reference-empty">Select Chat</div> : <>
          <header className="chats-conversation-header">
            <div className="chats-header-info">{isChannel ? <><strong>{activeChannel?.channel}</strong><div className="chats-member-stack">{[12,47,11,33,18,25,36].map((img) => <img key={img} src={`https://i.pravatar.cc/40?img=${img}`} alt=""/>)}</div></> : <div className="chats-header-person"><img src={`https://i.pravatar.cc/100?img=${activePerson?.img || 12}`} alt=""/><div><strong>{active}</strong><small>{activePerson?.role}</small></div></div>}</div>
            <div className="chats-header-actions"><button aria-label="Search conversation" type="button" onClick={() => setShowMessageSearch(v => !v)}><Search/></button><button aria-label="Audio call" type="button" onClick={() => setCallNotice("Audio calling needs a real-time calling service.")}><Phone/></button><button aria-label="Video call" type="button" onClick={() => setCallNotice("Video calling needs a real-time calling service.")}><Video/></button><button aria-label="More options" type="button" onClick={() => setModal(true)}><MoreVertical/></button></div>
          </header>
          {showMessageSearch && <input className="chats-inline-search" autoFocus placeholder="Search messages..." value={messageSearch} onChange={e => setMessageSearch(e.target.value)} />}
          {callNotice && <div className="chats-inline-notice" role="status">{callNotice}<button type="button" onClick={() => setCallNotice("")}>×</button></div>}
          {messageList()}
          {composer()}
        </>}
      </section>
    </div>
    <input ref={attachmentRef} type="file" hidden onChange={attachFile}/>
    {modal && active && <div className="chats-modal-backdrop" onClick={() => setModal(false)}><div className="chats-screen-modal" onClick={(e) => e.stopPropagation()}>
      <header className="chats-modal-header"><div className="chats-modal-title"><strong>{isChannel ? activeChannel?.channel : "#Screen edit"}</strong><div>{!isChannel && <img src={`https://i.pravatar.cc/80?img=${activePerson?.img || 12}`} alt=""/>}<span>{isChannel ? "Project members" : active}</span></div></div><div className="chats-modal-actions"><button aria-label="Search" type="button"><Search/></button><button aria-label="More" type="button"><MoreVertical/></button><button aria-label="Close modal" type="button" onClick={() => setModal(false)}><X/></button></div></header>
      {messageList(true)}{composer("modal-compose")}
    </div></div>}
  </Shell>;
}
export default Chats;
