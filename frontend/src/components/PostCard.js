
import './PostCard.css';
import { useState, useEffect } from 'react';

export default function PostCard(props) {

  const [likes, setLikes] = useState(props.content.likes);
  const [isLiked, setIsLiked] = useState(false);

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");

  const [currentUser, setCurrentUser] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(props.content.content);

  // Fetch current user
  useEffect(() => {
    fetch("http://localhost:5000/api/my-profile", {
      credentials: "include"
    })
      .then((res) => res.json())
      .then((data) => {
        setCurrentUser(data.user);
      })
      .catch((err) => console.log(err));
  }, []);

  // Fetch existing comments
  useEffect(() => {
    fetch(`http://localhost:5000/api/posts/${props.content._id}/comments`)
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setComments(data.comments);
      })
      .catch((err) => console.log(err));
  }, []);

  // Check whether current user already liked this post
  useEffect(() => {
    if (currentUser) {
      const alreadyLiked = likes.some(
        (userId) => userId.toString() === currentUser._id
      );

      setIsLiked(alreadyLiked);
    }
  }, [currentUser, likes]);

  // Like and Unlike Post
  const incLikeCount = () => {

    const url = `http://localhost:5000/api/posts/${props.content._id}/like`;

    fetch(url, {
      method: isLiked ? "DELETE" : "POST",
      credentials: "include"
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);

        if (data.post) {
          setLikes(data.post.likes);
          setIsLiked(!isLiked);
        }
      })
      .catch((err) => console.log(err));
  }

  // Add Comment
  const addComment = () => {

    if (commentText.trim() === "") {
      return;
    }

    fetch(`http://localhost:5000/api/posts/${props.content._id}/comments`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: commentText
      })
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);

        if (data.post) {
          setComments(data.post.comments);
          setCommentText("");
        }
      })
      .catch((err) => console.log(err));
  }

  // Delete Comment
  const deleteComment = (commentId) => {

    fetch(`http://localhost:5000/api/posts/${props.content._id}/comments`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        commentId: commentId
      })
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);

        if (data.message === "Comment deleted successfully") {
          setComments(comments.filter(
            (comment) => comment._id !== commentId
          ));
        }
      })
      .catch((err) => console.log(err));
  }

  // Edit Post
  const handleEdit = () => {

    fetch(`http://localhost:5000/api/posts/${props.content._id}`, {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        content: editContent
      })
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);

        if (data.post) {
          props.content.content = data.post.content;
          setEditContent(data.post.content);
          setIsEditing(false);
        }
      })
      .catch((err) => console.log(err));
  }

  // Delete Post
  const handleDelete = () => {

    fetch(`http://localhost:5000/api/posts/${props.content._id}`, {
      method: "DELETE",
      credentials: "include"
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);

        if (data.message === "Post deleted successfully") {
          props.setPosts((prevPosts) =>
            prevPosts.filter((post) => post._id !== props.content._id)
          );
        }
      })
      .catch((err) => console.log(err));
  }

  return (
    <div className="post-card">

      <h3>{props.content.user ? props.content.user.name : "Unknown User"}</h3>

      {isEditing ? (
        <div>
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
          />
          <button onClick={handleEdit}>Save</button>
          <button onClick={() => {
            setEditContent(props.content.content);
            setIsEditing(false);
          }}>Cancel</button>
        </div>
      ) : (
        <p>{props.content.content}</p>
      )}

      {currentUser && props.content.user &&
        currentUser._id === props.content.user._id && (
          <>
            <button onClick={() => setIsEditing(true)}>
              Edit
            </button>

            <button onClick={handleDelete}>
              Delete Post
            </button>
          </>
        )}

      <button onClick={incLikeCount}>
        {isLiked ? "Unlike" : "Like"} ({likes.length})
      </button>

      <div>
        <input
          type="text"
          placeholder="Write a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
        />

        <button onClick={addComment}>Comment</button>
      </div>

      <div>
        {comments.map((comment, index) => (
          <div key={index}>
            <p>
              {comment.user && comment.user.name
                ? comment.user.name
                : "You"}: {comment.text || comment}
            </p>

            {currentUser && comment.user &&
              comment.user._id === currentUser._id && (
                <button onClick={() => deleteComment(comment._id)}>
                  Delete
                </button>
              )}
          </div>
        ))}
      </div>

    </div>
  )
}
