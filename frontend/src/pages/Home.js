
import PostCard from "../components/PostCard";
import "./Home.css";
import CreatePost from "../components/CreatePost";
import { useState, useEffect } from "react";

function Home() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/posts")
      .then((res) => res.json())
      .then((data) => {
        console.log(data.posts);
        setPosts(data.posts);
      })
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className="home">
      <h1>Welcome to DevConnect</h1>
      <p>Connect with developers and share your knowledge.</p>

      <CreatePost setPosts={setPosts} />

      {posts.map((post, index) => {
        return (
          <PostCard
            key={index}
            content={post}
            setPosts={setPosts}
          />
        );
      })}
    </div>
  );
}

export default Home;
