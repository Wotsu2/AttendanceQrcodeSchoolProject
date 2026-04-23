// QrCodeScanner.jsx
import React, { useEffect, useRef, useState } from "react";
import QrScanner from "qr-scanner"; // or use CDN

const QrCodeScanner = ({ onScan, onNewScan }) => {
    const API_BASE_URL = `http://${window.location.hostname}:3000`;

    const videoRef = useRef(null);
    let scanner;

    const [qrCodeToken, setQrcodeTotken] = useState("");
    const [time, setTime] = useState("");

    const handleQrLogin = async (token) => {
        
        const response = await fetch(`${API_BASE_URL}/Qrlogin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ qrCodeToken: token }),
        });
        const data = await response.json();
        console.log("Login response:", data);
        
        // Call the function passed from App.jsx
        if (onNewScan) {
            onNewScan(data);
        }
    };


    useEffect(() => {
        if (videoRef.current) {
        scanner = new QrScanner(videoRef.current, (result) => {
            console.log("Scanned QR:", result);
            setQrcodeTotken(result);
            handleQrLogin(result);
            if (onScan) onScan(result);

        });
        scanner.start().catch(err => console.error("Camera error:", err));
        }

        return () => {
        if (scanner) scanner.stop();
        };
    }, [onScan]);

    return (
        <div style={{ textAlign: "center" }}>
        <video ref={videoRef} style={{ width: "300px", height: "300px" }}></video>
        </div>
    );
    };

export default QrCodeScanner;