import WebIcon from "./assets/roll-call.png";
import Dashboard_Icon from "./assets/dashboard.png";
import Analysis_Icon from "./assets/analysis.png";
import AddUser_Icon from "./assets/add-user.png";
import logout_Icon from "./assets/logout.png";
import reset_Icon from "./assets/reset.png";

import Dashboard from "./Dashboard.jsx";
import RegisterTab from "./registerTab.jsx";
import React, { useState, useEffect } from "react";
 
import { useNavigate } from 'react-router-dom';

function admin( attendanceList,  setAttendanceList) {
    const API_BASE_URL = `http://${window.location.hostname}:3000`;
    const [isActive, setIsActive] = useState(false);
    const navigate = useNavigate();

    <Dashboard 
    isActive={isActive} 
    attendanceList={attendanceList} 
    setAttendanceList={setAttendanceList}/>

    const handleRegistertab = () => {
        navigate('/RegisterTab');
        
    };
    const handleDashboard = () => {
        navigate('/Dashboard');
    };

    const handleReset = async () => {
        try{
            const response = await fetch(`${API_BASE_URL}/admin/reset`, {
                method: "POST"
            });
            const data = await response.json();
            alert(data.message);

        } catch (error) {
            console.error("Fetch error:", error);
            alert("Could not connect to the server. Check if the backend is running!");
        }
    };

    const handleLogout = () => {
        alert('clicked')
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("username","");
        localStorage.clear();
        navigate('/');
    };

    useEffect(() => {
        // Check if the login flag exists in localStorage
        const isLoggedIn = localStorage.getItem("isLoggedIn");

        if (!isLoggedIn) {
        // If not logged in, force them back to the Login page
            navigate('/');
        }
    }, [navigate]);

    return(
        <div className="admin-container">
            <div className="admin-menubar">
                <ul>
                    <li><button className="menuBtn"><img src={WebIcon} className="menuBtnImg" alt="Arena" /></button></li>
                    <li><button id="dashboard" onClick={handleDashboard}><img src={Dashboard_Icon} alt="Dashboard" /></button></li>
                    <li><button onClick={handleRegistertab}><img src={AddUser_Icon} alt="Add User" /></button></li>
                    <li><button onClick={handleReset}><img src={reset_Icon} alt="Reset Dashboard" /></button></li>
                    <li><button className="Logout-btn" onClick={handleLogout}><img src={logout_Icon} alt="Logout" /></button></li>
                </ul>
            </div>
        </div>
    )
}

export default admin;