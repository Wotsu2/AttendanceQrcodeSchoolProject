import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Loginform from "./Loginform.jsx";
import Idcard from "./Idcard.jsx";
import Admin from "./admin.jsx";  
import Dashboard from './Dashboard.jsx';
import RegisterTab from './registerTab.jsx';
import QrScanner from './QrCodeScanner.jsx';
import React, { useState } from "react";

function App() {
  const handleScan = (result) => {
    alert("QR Scanned: " + result);
    // Optional: redirect
    // window.location.href = result;
  };

  const [attendanceList, setAttendanceList] = useState([]);

  const addAttendance = (newRecord) => {
      setAttendanceList((prev) => [newRecord, ...prev]);
  };
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Loginform/>}></Route>
        <Route path="/admin" 
              element={<Admin 
              attendanceList={attendanceList}
              setAttendanceList={setAttendanceList} />}></Route>
        <Route path="/Dashboard" element={<Dashboard attendanceList={attendanceList} setAttendanceList={setAttendanceList}/>}></Route>
        <Route path="/RegisterTab" element={<RegisterTab/>}></Route>
        <Route path="Scanner" element={<QrScanner onScan={handleScan} onNewScan={addAttendance}/>}></Route>
        <Route path="/Idcard" element={<Idcard/>}></Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App
