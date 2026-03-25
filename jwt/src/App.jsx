import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Items from "./pages/Items";
import ChatApp from "./ChatApp";
import RoomList from "./RoomList";
import React, { useState } from "react";

function App() {

  const [username, setUsername] = useState('');
  return (
    <BrowserRouter>
      <div style={{ maxWidth: "800px", margin: "40px auto", padding: "0 16px" }}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/items" element={<Items />} />
          <Route path="/chat" element={<ChatApp/>}/>
          <Route path="/multichat" element={<RoomList username={username} setUsername={setUsername} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;