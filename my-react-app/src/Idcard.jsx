import printIcon from "./assets/printer.png";
import editIcon from "./assets/edit.png";
import logoutIcon from "./assets/logout.png";

import { useReactToPrint } from "react-to-print";
import React, { useRef, useEffect, useState } from 'react';
import { QRCodeCanvas } from "qrcode.react";
import { useNavigate } from 'react-router-dom';

function Idcard(){
    const API_BASE_URL = `http://${window.location.hostname}:3000`;

    const [firstname, setFirstname] = useState();
    const [middlename, setMiddlename] = useState();
    const [lastname, setLastname] = useState();
    const [age, setAge] = useState();
    const [address, setAddress] = useState();
    const [contact, setContact] = useState();

    const [Visible, setVisible] =  useState(false);
    const componentRef = useRef(null);
    const navigate = useNavigate();

    const handlePrint = useReactToPrint({
        contentRef: componentRef, 
        documentTitle: "User_ID_Card",
        onAfterPrint: () => console.log("Print window closed"),
        onPrintError: (error) => console.error("Print failed:", error),
    });
    const handleLogout = () => {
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

    const handleEdit = async (id) => {
        try {
            
            const response = await fetch(`${API_BASE_URL}/api/users/edit`, {
                method: 'POST',
                headers: { 'Content-Type' : 'application/json'},
                body: JSON.stringify({
                    user_id: id,
                    firstname,
                    middlename,
                    lastname,
                    age,
                    address,
                    contact
                })
            })
            const data = await response.json();
            alert(data.message);
        } catch (error) {
            console.error("Fetch error:", error);
            alert("Could not connect to the server. Check if the backend is running!");
        }
    };
    
    const [users, setUsers] = useState(null);
    const storedUsername = localStorage.getItem("username");
    useEffect(() => {
        
        // Pass the username as a query string
        if (storedUsername) {

            fetch(`${API_BASE_URL}/api/users?username=${storedUsername}`)
                .then(response => response.json())
                .then(data => {console.log(data); 
                    setUsers(Array.isArray(data) ? data[0] : data);
                })
                .catch(err => console.error("Error:", err));
        }
    }, [storedUsername]);

    return (
        <div className="id-container" ref={componentRef}>
            {users ? (
                <div className="idUnit">
                    <div className="id-frontpage">
                        <img 
                            className="user-photo" 
                            src={`http://192.168.100.4:3000/uploads/${users.picture}`}
                            alt="User Profile" 
                        />
                        <p className="user-name">{users.firstname} {users.middlename} {users.lastname}</p>
                        <p className="underline"></p>
                        <p className="user-id">{users.user_id}</p>
                        <p className="user-qrcode">
                            <QRCodeCanvas value={users.qrcode ? String(users.qrcode) : ""} size={128} />
                        </p>
                        <p id="sig-underline"></p>
                        <p id="signature">Signature</p>
                    </div>

                    <div className="id-backpage">
                        <span>Lastname:<p>{users.lastname}</p></span>
                        <p id="underline"></p>
                        <span>Middlename:<p>{users.middlename}</p></span>
                        <p id="underline"></p>
                        <span>Firstname:<p>{users.firstname}</p></span>
                        <p id="underline"></p>
                        <span>Age:<p>{users.age}</p></span>
                        <p id="underline"></p>
                        <span>Address:<p>{users.address}</p></span>
                        <p id="underline"></p>
                        <span>Contact:<p>{users.contact}</p></span>
                        <p id="underline"></p>
                    </div>

                    <div className="navbar">
                        <button><img onClick={handlePrint} src={printIcon} alt="Print" /></button>
                        <button><img onClick={() => setVisible(!Visible)} src={editIcon} alt="Edit" /></button>
                        <button><img onClick={handleLogout} src={logoutIcon} alt="Logout" /></button>
                    </div>

                    {Visible && (
                        <div className="edit-container">
                            <h3>Edit Information</h3>
                            <input type="text" placeholder="Firstname" onChange={(e) => setFirstname(e.target.value)}/>
                            <input type="text" placeholder="Middlename" onChange={(e) => setMiddlename(e.target.value)}/>
                            <input type="text" placeholder="Lastname" onChange={(e) => setLastname(e.target.value)}/>
                            <input type="text" placeholder="Age" onChange={(e) => setAge(e.target.value)}/>
                            <input type="text" placeholder="Address" onChange={(e) => setAddress(e.target.value)}/>
                            <input type="text" placeholder="Contact" onChange={(e) => setContact(e.target.value)}/>
                            <button onClick={() => handleEdit(users.user_id)}>Save</button>
                        </div>
                    )}
                </div>
            ) : (
                <p>Loading your ID card...</p>
            )}
        </div>
    );
}

export default Idcard;