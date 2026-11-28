import React from "react";
import "./Button.css";
function Button({children,secondary=false}){return <button className={secondary?"btn secondary":"btn"}>{children}</button>}
export default Button;
