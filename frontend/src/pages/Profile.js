import React, { useState, useEffect } from 'react'
import './Profile.css';

export default function Profile() {

  const [user, setUser] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");

  // Fetch Profile
  useEffect(() => {

    fetch("http://localhost:5000/api/my-profile", {
      credentials: "include"
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setUser(data.user);
      })
      .catch((err) => console.log(err));

  }, []);

  // Edit Profile
  const handleEdit = () => {
    setName(user.name);
    setBio(user.bio);
    setSkills(user.skills.join(", "));
    setIsEditing(true);
  }

  // Save Profile
  const handleSave = () => {

    fetch("http://localhost:5000/api/my-profile", {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: name,
        bio: bio,
        skills: skills.split(",").map((skill) => skill.trim())
      })
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);

        if (data.user) {
          setUser(data.user);
          setIsEditing(false);
        }
      })
      .catch((err) => console.log(err));
  }

  return (
    <div className="profile-page">
      <h1>Developer Profile</h1>

      {user && (
        <div className="profile-container">

          {isEditing ? (

            <div className="profile-edit">
              <h2>Edit Profile</h2>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
              />

              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write your bio"
              />

              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Enter skills separated by commas"
              />

              <button onClick={handleSave}>Save Profile</button>

              <button onClick={() => setIsEditing(false)}>Cancel</button>
            </div>

          ) : (

            <div className="profile-details">
              <h2>{user.name}</h2>
              <p>Email: {user.email}</p>
              <p>Bio: {user.bio}</p>

              <h3>Skills</h3>

              <div className="profile-skills">
                {user.skills.map((skill, index) => (
                  <span key={index}>{skill}</span>
                ))}
              </div>

              <button onClick={handleEdit}>Edit Profile</button>
            </div>

          )}

        </div>
      )}
    </div>
  );

}