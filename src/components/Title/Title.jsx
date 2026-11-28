import React from "react";
import "./Title.css";
function Title({eyebrow,title,sub,action}){return <div className="page-title"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{sub&&<p>{sub}</p>}</div>{action}</div>}
export default Title;
