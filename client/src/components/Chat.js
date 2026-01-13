import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom"; 
import { toast } from "react-toastify";
import "./Chat.css"; 

const Chat = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  
  const myId = localStorage.getItem("userId");
  const myEmail = localStorage.getItem("userEmail");
  const token = localStorage.getItem("token");
  const scrollRef = useRef();
  const location = useLocation();

  // Initial Load
  useEffect(() => {
    if(!token) return;
    fetchConversations();
  }, [token]);

  // Handle ?chatWith=ID URL param
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const chatWithId = params.get("chatWith");

    if (chatWithId && conversations.length >= 0) {
        const targetIdInt = parseInt(chatWithId);
        const existingUser = conversations.find(u => u.user_id === targetIdInt);
        
        if (existingUser) {
            setSelectedUser(existingUser);
        } else {
            fetchNewChatUser(chatWithId);
        }
    }
  }, [location.search, conversations]); 

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Poll for new messages when a user is selected
  useEffect(() => {
    if (selectedUser) {
        fetchMessages(selectedUser.user_id);
        const interval = setInterval(() => fetchMessages(selectedUser.user_id), 3000);
        return () => clearInterval(interval);
    }
  }, [selectedUser]);

  const fetchNewChatUser = async (id) => {
      try {
          const res = await axios.get(`http://localhost:5000/profile/${id}`);
          const newUser = { 
              user_id: parseInt(id), 
              username: res.data.username, 
              email: res.data.email 
          };
          // Add to list strictly if not exists
          setConversations(prev => {
              if (prev.find(u => u.user_id === newUser.user_id)) return prev;
              return [newUser, ...prev];
          });
          setSelectedUser(newUser);
      } catch (err) { console.error("Error loading user", err); }
  };

  const fetchConversations = async () => {
    try {
        const res = await axios.get(`http://localhost:5000/conversations?userId=${myId}`);
        setConversations(res.data);
        setLoading(false);
    } catch (err) { console.error(err); setLoading(false); }
  };

  const fetchMessages = async (otherId) => {
    try {
        const res = await axios.get(`http://localhost:5000/messages/${otherId}?userId=${myId}`);
        setMessages(res.data);
    } catch (err) { console.error(err); }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
        await axios.post("http://localhost:5000/messages", {
            sender_email: myEmail,
            receiver_id: selectedUser.user_id,
            content: newMessage
        }, { headers: { "Authorization": `Bearer ${token}` } });
        
        setNewMessage("");
        fetchMessages(selectedUser.user_id);
        // Refresh convo list to bump user to top (optional logic)
        fetchConversations();
    } catch (err) { toast.error("Failed to send message"); }
  };

  return (
    <div className="chat-wrapper">
      <div className="chat-container">
        
        {/* LEFT SIDEBAR */}
        <div className="chat-sidebar">
          <div className="sidebar-header">
            <h2>Messages</h2>
          </div>
          
          <div className="conversation-list">
            {loading ? (
                <div style={{padding:"20px", textAlign:"center", color:"#9CA3AF"}}>Loading...</div>
            ) : conversations.length === 0 ? (
                <div style={{padding:"40px 20px", textAlign:"center", color:"#9CA3AF"}}>
                    <div style={{fontSize:"24px", marginBottom:"10px"}}>📭</div>
                    <p style={{fontSize:"13px"}}>No conversations yet.</p>
                </div>
            ) : (
                conversations.map(user => (
                    <div 
                        key={user.user_id} 
                        className={`conversation-item ${selectedUser?.user_id === user.user_id ? "active" : ""}`}
                        onClick={() => setSelectedUser(user)}
                    >
                        <div className="user-avatar-circle">
                            {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                            <div className="user-name">{user.username}</div>
                            <div className="user-email">{user.email}</div>
                        </div>
                    </div>
                ))
            )}
          </div>
        </div>

        {/* RIGHT CHAT AREA */}
        <div className="chat-main">
          {selectedUser ? (
              <>
                  {/* Chat Header */}
                  <div className="chat-header">
                      <div className="user-avatar-circle small">
                          {selectedUser.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="chat-with-name">{selectedUser.username}</span>
                  </div>
                  
                  {/* Messages */}
                  <div className="messages-area">
                      {messages.length === 0 && (
                          <div className="empty-chat-placeholder">
                              <div style={{fontSize:"40px", marginBottom:"10px"}}>👋</div>
                              <p>Say hello to <strong>{selectedUser.username}</strong>!</p>
                              <p style={{fontSize:"12px", color:"#9CA3AF"}}>Is this item still available?</p>
                          </div>
                      )}
                      {messages.map((msg, index) => {
                          const isMe = msg.sender_id === parseInt(myId);
                          return (
                              <div key={index} className={`message-row ${isMe ? "sent" : "received"}`}>
                                  <div className={`message-bubble ${isMe ? "bubble-sent" : "bubble-received"}`}>
                                      {msg.content}
                                      <span className="message-time">
                                          {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                      </span>
                                  </div>
                              </div>
                          );
                      })}
                      <div ref={scrollRef} />
                  </div>

                  {/* Input */}
                  <form className="chat-input-container" onSubmit={handleSendMessage}>
                      <input 
                          type="text" 
                          className="chat-input-field" 
                          placeholder="Type a message..." 
                          value={newMessage}
                          onChange={e => setNewMessage(e.target.value)}
                      />
                      <button type="submit" className="send-button">
                          Send
                      </button>
                  </form>
              </>
          ) : (
              <div className="no-chat-selected">
                  <div className="icon-circle">💬</div>
                  <h3>Your Messages</h3>
                  <p>Select a conversation from the left to start chatting.</p>
              </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Chat;