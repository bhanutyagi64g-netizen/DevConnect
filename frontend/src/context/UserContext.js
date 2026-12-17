import { createContext, useState,useEffect } from 'react';

const UserContext = createContext();

export function UserProvider({ children }) {

  const [user, setUser] = useState(null);
 
  useEffect(() => {
    fetch("http://localhost:5000/api/my-profile", {
      credentials: "include"
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        }
        return null;
      })
      .then((data) => {
        if (data) {
          setUser(data.user);
        }
      })
      .catch((err) => console.log(err));
  }, []);
  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export default UserContext;