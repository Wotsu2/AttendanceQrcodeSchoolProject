import React, { useState } from "react";
import Admin from "./admin.jsx";


function registerTab(){
    const API_BASE_URL = `http://${window.location.hostname}:3000`;


    const generatedCode = Math.floor(100000 + Math.random() * 900000);
    const user_Id = `A${generatedCode}`;
    const defaultPassword = "12345678";
    const generateQrcode = Math.floor(100000 + Math.random() * 900000);

    const [firstname, setFirstname] = useState("");
    const [isFocused, setIsFocused] = useState(false)
    const shouldMove = isFocused || firstname.length > 0;

    const [middlename, setMiddlename] = useState("");
    const [isFocused2, setIsFocused2] = useState(false)
    const shouldMove2 = isFocused2 || middlename.length > 0;

    const [lastname, setLastname] = useState("");
    const [isFocused3, setIsFocused3] = useState(false)
    const shouldMove3 = isFocused3 || lastname.length > 0;

    const [age, setAge] = useState("");
    const [isFocused4, setIsFocused4] = useState(false)
    const shouldMove4 = isFocused4 || age.length > 0;

    const [address, setAddress] = useState("");
    const [isFocused5, setIsFocused5] = useState(false)
    const shouldMove5 = isFocused5 || address.length > 0;

    const [contact, setContact] = useState("");
    const [isFocused6, setIsFocused6] = useState(false)
    const shouldMove6 = isFocused6 || contact.length > 0;
    
    const [selectedFile, setSelectedFile] = useState(null);

    const handlePhoto = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();

        reader.onloadend = () => {
            setUserPhoto(reader.result);
        };
        if (file) {
            reader.readAsDataURL(file);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();

        const formData = new FormData();

        formData.append("user_id", user_Id);
        formData.append("defaultPassword", defaultPassword);
        formData.append("generateQrcode", generateQrcode);
        formData.append("firstname", firstname);
        formData.append("middlename", middlename);
        formData.append("lastname", lastname);
        formData.append("age", age);
        formData.append("address", address);
        formData.append("contact", contact);
        formData.append("photo", selectedFile);

        const response = await fetch(`${API_BASE_URL}/insert`, {
            method: "POST",
            body: formData
        });

        const data = await response.json();
        alert(data.message);

    };

    return(
        <div className="outside-bg">  
            <div className="register-bg">    
                <div className="register-container">
                    <form onSubmit={handleCreate}>
                        <p className={`firstname ${shouldMove ? 'fs-moved' : ''}`} id="fn">Firstname</p>
                        <input type="text" 
                        value={firstname}
                        onChange={(e) => setFirstname(e.target.value)}
                        onFocus={() => setIsFocused(true)} 
                        onBlur={() => setIsFocused(false)} required/>

                        <p className={`middlename ${shouldMove2 ? 'mn-moved' : ''}`} id="mn">Middlename</p>
                        <input type="text"
                        value={middlename}
                        onChange={(e) => setMiddlename(e.target.value)}
                        onFocus={() => setIsFocused2(true)} 
                        onBlur={() => setIsFocused2(false)} required/>

                        <p className={`lastname ${shouldMove3 ? 'ls-moved' : ''}`} id="ln">Lastname</p>
                        <input type="text"
                        value={lastname}
                        onChange={(e) => setLastname(e.target.value)}
                        onFocus={() => setIsFocused3(true)} 
                        onBlur={() => setIsFocused3(false)} required/>

                        <p className={`age ${shouldMove4 ? 'age-moved' : ''}`} id="age">Age</p>
                        <input type="text"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        onFocus={() => setIsFocused4(true)} 
                        onBlur={() => setIsFocused4(false)} required/>

                        <p className={`address ${shouldMove5 ? 'moved' : ''}`} id="address">Address</p>
                        <input type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        onFocus={() => setIsFocused5(true)} 
                        onBlur={() => setIsFocused5(false)} required/>

                        <p className={`contact ${shouldMove6 ? 'moved' : ''}`} id="contact">Contact</p>
                        <input type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        onFocus={() => setIsFocused6(true)} 
                        onBlur={() => setIsFocused6(false)} required/>

                        <input className="upload-btn" type="file" accept="image/* " onChange={(e) => setSelectedFile(e.target.files[0])}/>

                        <button className="reg-btn" type="submit">Create</button>
                    </form>
                    
                </div>
            </div>
            <Admin></Admin>
        </div>
    )
}

export default registerTab;