import Present from "./assets/support.png";
import Absent from "./assets/absent.png";
import Late from "./assets/late.png";
import Admin from "./admin.jsx";
import Dates from "./dates.jsx";
import { AttendanceProvider } from './attendanceContext.jsx';

import React, { useState, useEffect } from "react";

function Dashboard({ isActive, attendanceList, setAttendanceList }) {
    const API_BASE_URL = `http://${window.location.hostname}:3000`;
    
    const [activeRow, setActiveRow] = useState(null);
    const [userId, setUserId] = useState(null);
    const handleToggle = (id) => {
        // If the same row is clicked again, hide it (set to null), otherwise show it
        setActiveRow(activeRow === id ? null : id);
        setUserId(id);
    };

    const [stats, setStats] = useState({ present: 0, absent: 0, late: 0 });
    useEffect(() => {
        fetch(`${API_BASE_URL}/admin/dashboard`)
            .then(response => response.json())
            .then(data => {
                console.log(data);
                setStats(data);
            })
            .catch(err => console.error("Error:", err));
        fetch(`${API_BASE_URL}/api/attendance-history`)
            .then(res => res.json())
            .then(data => {setAttendanceList(data);})
    }, []);
    console.log("Current Attendance List:", attendanceList);
    
    return(
        <div>
            <Dates isActive={activeRow} userId={userId}></Dates>
           {stats ? ( 
                <div className={`admin-content ${isActive ? "DashboardActive" : "DashboardHidden"}`}>
                    <div className="summary-container">
                        <div className="present-summary">
                            <h1></h1>
                            <ul>
                                <li><img src={Present} alt="Present" /></li>
                                <li><p id="on-time">{stats.present || 0}</p></li>
                            </ul>
                        </div>
                        <div className="absent-summary">
                            <h1></h1>
                            <ul>
                                <li><img src={Absent} alt="Absent" /></li>
                                <li><p id="Absent">{stats.absent || 0}</p></li>
                            </ul>
                        </div>
                        <div className="late-summary">
                            <h1></h1>
                            <ul>
                                <li><img src={Late} alt="Late" /></li>
                                <li><p id="LateIn">{stats.late || 0}</p></li>
                            </ul>
                        </div>
                    </div>

                    <div className="student-list">
                        <table>
                            <thead>
                                <tr>
                                    <th><p>ID</p></th>
                                    <th><p>NAME</p></th>
                                    <th><p>PRESENT</p></th>
                                    <th><p>LATE</p></th>
                                    <th><p>ABSENT</p></th>
                                    <th><p>DATE</p></th>
                                </tr>
                                
                            </thead>
                        </table>
                        <table className="tb-scroll">
                            <tbody>
                                {attendanceList.map((row) => (
                                    <tr key={row.user_id} onClick={() => handleToggle(row.user_id)}>
                                        <td className="id">{row.user_id}</td>
                                        <td className="name">{row.firstname} {row.middlename} {row.lastname}</td>
                                        <td className="presents">{row.present || 0}</td>
                                        <td className="lates">{row.late || 0}</td>
                                        <td className="absents">{row.absent || 0}</td>
                                        <td className="times">{row.clock || 0}</td>
                                        
                                        
                                    </tr>
                                    
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <p>Loading your ID card...</p>
            )}
            <Admin></Admin>
        </div>
    )
}
export default Dashboard;