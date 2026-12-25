import React, { useState } from "react";
import axios from "axios";
import "./App.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { Route, Routes } from "react-router-dom";
import Add from "./pages/Add";
import Order from "./pages/Order";
import List from "./pages/List";
import Login from "./pages/Login";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
// Le token admin est envoyé avec chaque requête axios
const savedToken = localStorage.getItem("adminToken");
if (savedToken) axios.defaults.headers.common.token = savedToken;

const App = () => {
  const [token, setToken] = useState(savedToken);

  const handleLogin = (newToken) => {
    localStorage.setItem("adminToken", newToken);
    axios.defaults.headers.common.token = newToken;
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    delete axios.defaults.headers.common.token;
    setToken(null);
  };

  const url = "http://localhost:4000";
  if (!token) {
    return (
      <div>
        <ToastContainer />
        <Navbar />
        <hr />
        <Login url={url} onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div>
      <ToastContainer />
      <Navbar onLogout={handleLogout} />
      <hr />
      <div className="flex">
        <Sidebar />
        <Routes>
          <Route path="/add" element={<Add  url={url} />} />
          <Route path="/order" element={<Order url={url}/>}/>
          <Route path="/list" element={<List url={url} />}/>
        </Routes>
      </div>
    </div>
  );
};

export default App;
