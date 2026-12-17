import React, { useContext } from 'react'
import { Link } from 'react-router-dom';
import UserContext from '../context/UserContext';
import './Navbar.css';

export default function Navbar() {

  const { user, setUser } = useContext(UserContext);

  const handlelogOut = () => {
    fetch("http://localhost:5000/api/logout", {
      method: "POST",
      credentials: "include"
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setUser(null);
      })
      .catch((err) => console.log(err));
  }

  return (
    <nav>
      <h2>DevConnect</h2>

      <Link to="/">Home</Link>

      {user ? (
        <>
          <Link to="/profile">Profile</Link>
          <button onClick={handlelogOut}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  )
}