import React, { useState, useEffect } from "react";


function dates({ isActive, userId }) {
    const API_BASE_URL = `http://${window.location.hostname}:3000`;
    const [attendance, setAttendance] = useState(null);

    useEffect(() => {
        if (isActive && userId) {
            fetch(`${API_BASE_URL}/api/attendance-days?user_id=${userId}`)
                .then(res => res.json())
                .then(data => {
                                console.log("RAW DATA FROM BACKEND:", data); // Check this in your browser console
                                setAttendance(data);
                            })
                .catch(err => console.error(err));
        }
    }, [isActive, userId]); // Re-run when a different user is clicked
    console.log("day list:", attendance);
    console.log("userId in Dates component:", userId);
    // Helper to determine color based on database value
    const getDayColor = (val) => {
        if (val === 'Present') return 'green';
        if (val === 'Absent') return 'red';
        if (val === 'Late') return 'gray';
    };

    return (
        <div style={{ right: isActive ? '15rem' : '0rem', transition: '0.5s ease' }} className="dates-container">
            <div  className="dates-content">
                <h1>School Days</h1>
                <ul>
                    {/* Render days only if attendance data exists */}
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                        <li key={num} style={{ backgroundColor: getDayColor(attendance?.[`day${num}`]) }}>
                            <p>Day {num}: {attendance?.[`day${num}`] || '---'}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
export default dates;