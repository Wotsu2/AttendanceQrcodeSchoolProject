import { useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

import { useState } from "react";

import "./PhoneResolution.css";
// You may want to rename PhoneResolution.css to something more descriptive 
// and move the book styling there.

function Loginform() {
    const API_BASE_URL = `http://${window.location.hostname}:3000`;

    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (response.ok) {
            setTimeout(() => {
                localStorage.setItem("isLoggedIn", "true");
                localStorage.setItem("username", data.user.username);
                localStorage.setItem("role", data.user.role);

                // Routes based on role from database
                if (data.user.role === 'student')      navigate('/Idcard');
                if (data.user.role === 'professor')  navigate('/admin');
                if (data.user.role === 'scanner')    navigate('/Scanner');

            }, 1600);
        } else {
            alert(data.message);
        }
    };

    return(
        <div className="background">
            <div className="container">
                <form onSubmit={handleLogin}>
                    <div className="username">
                        <input onChange={(e) => setUsername(e.target.value)} type="text" placeholder="    Username" required/>
                    </div>

                    <div className="password">
                        <input onChange={(e) => setPassword(e.target.value)} type={showPassword ? "text" : "password"} placeholder="    Password" required/>
                        <span 
                            className="eye-icon" 
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>

                    <button className="login-btn" type="submit">Login</button>
                </form>
            </div>
            
        </div>
    );
}

export default Loginform;