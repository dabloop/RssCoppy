import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faHouse,
    faBookmark,
    faTowerBroadcast,
    faMagnifyingGlass,
    faGear,
    faDoorOpen,
} from '@fortawesome/free-solid-svg-icons';

import {
    Button
} from '@mui/material';

import { useState } from "react";


export default function Navbar ({switchTab, activeTab, openModal}) {


    const [hoveredTile, setHoveredTile ] = useState(null);

    const Navicon = ({ icon, active }) => {

        return (
            <FontAwesomeIcon style={{color: `${active ? "#7a8aff" : "#666"}`}} className="nav-icon" icon={icon} />   
        )
    }
    
    const Navtitle = ({ active, title, children }) => {
        
        return (
            <div className={`nav-title ${active ? "active" : ""}`} style={{
                    color: `${active ? "#7a8aff" : "#666"}`,
                    fontSize: "12px",      
                    // marginBottom: "10px"        
                }
            }>
                <span>{title}</span>
            </div>
        )
    }

    const Navitem = ({ title, icon, noSwitch, onClick}) => {

        const active = activeTab === title;

        return (
            <div onClick={() => {
                if(onClick) return onClick();
                if(!noSwitch) switchTab(title);
            }}
            className={`nav-item ${active ? "active" : ""}`} 
                style={{
                    width: "100%", 
                    height: "50px", 
                    borderRadius: "10px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    justifyItems: "center",
                    cursor: "pointer",
                    color: "#666",
                    padding: "15px",
                    gap: "2px",
                    userSelect: "none",
                    backgroundColor: `${hoveredTile === title ? "rgb(42, 42, 73)" : active ? "rgb(42, 42, 73)" : ""}`,                 
                }}
                onMouseEnter={() => {setHoveredTile(title)}}
                onMouseLeave={() => {setHoveredTile(null)}}
            >
                
                <Navicon icon={icon}  active={active}/>
                <Navtitle  title={title} active={active} />
            </div>
        )
    }

    return ( 
        <div 
            style={
                { 
                    backgroundColor: "var(--navbar-color)", 
                    width: '90px', 
                    minWidth: '60px', 
                    overflowY: 'auto', 
                    padding: "10px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "20px",
                    borderRight: '0.5px solid #252540' 
                }   
            }
            
            className="nav"
        >

            <Navitem icon={faTowerBroadcast} title={"Feeds"} />
            <Navitem icon={faHouse} title={"Home"} />
            <Navitem icon={faBookmark} title={"Saved"} />
            <Navitem icon={faMagnifyingGlass} title={"Search"} />

            <div className="nav-bottom" style={{ gap: "20px", display: "flex", flexDirection: "column", marginTop: "auto"}}>
                <Navitem icon={faGear} title={"Settings"} />
                <Navitem onClick={() => { openModal("logOut") }} icon={faDoorOpen} title={"logout"} noSwitch={true}/>
            </div>
        </div>
    )
}