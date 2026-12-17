import { useState } from 'react'
import './CreatePost.css';

export default function CreatePost(props) {

  const [content, setContent] = useState("");

  const handlePublish = () => {

    if (content.trim() === "") {
      return;
    }

    fetch("http://localhost:5000/api/posts", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        content: content
      })
    })
      .then((res) => res.json())
     .then((data) => {
  console.log(data);
  props.setPosts((prevPosts) => [...prevPosts, data.post]);
  setContent("");
})
      .catch((err) => console.log(err));

  }

  return (
    <div className="create-post">
      <h3>Create a Post</h3>

      <textarea
        placeholder="What's on your mind?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <button onClick={handlePublish}>Publish</button>
    </div>
  )
}