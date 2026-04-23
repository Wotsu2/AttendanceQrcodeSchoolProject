import React, { createContext, useState } from 'react';

export const AttendanceContext = createContext();

export const AttendanceProvider = ({ children }) => {
    const [attendanceList, setAttendanceList] = useState([]);
    return (
        <AttendanceContext.Provider value={{ attendanceList, setAttendanceList }}>
            {children}
        </AttendanceContext.Provider>
    );
};