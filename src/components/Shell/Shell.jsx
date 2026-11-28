import React from "react";
import "./Shell.css";
import Header from "../Header/Header";
function Shell({children}){return <><Header/><main className="page">{children}</main></>}
export default Shell;
