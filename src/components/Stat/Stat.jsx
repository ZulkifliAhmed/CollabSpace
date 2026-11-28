import React from "react";
import "./Stat.css";
import Card from "../Card/Card";
function Stat({label,value,change,icon,color}){return <Card className="stat"><div className="stat-top"><span>{label}</span><span className={"stat-icon "+(color||"")}>{icon}</span></div><div className="stat-bottom"><strong>{value}</strong><small className="positive">{change}</small></div></Card>}
export default Stat;
