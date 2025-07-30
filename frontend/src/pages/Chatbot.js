import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import '../styles/Chatbot.css';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { id: 1, type: 'bot', message: 'Hi! I can help with electric car questions. Ask about specific cars, prices, or financing.' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const newMessage = {
      id: messages.length + 1,
      type: 'user',
      message: inputMessage
    };

    setMessages([...messages, newMessage]);
    const currentInput = inputMessage;
    setInputMessage('');
    setIsLoading(true);

    try {
      const thinkingDelay = Math.random() * 800 + 700;
      await new Promise(resolve => setTimeout(resolve, thinkingDelay));

      const response = await axios.post('/api/chatbot', {
        message: currentInput
      });

      const responseLength = response.data.response.length;
      const typingTime = Math.min(responseLength * 25, 2500);
      await new Promise(resolve => setTimeout(resolve, typingTime));

      const botResponse = {
        id: messages.length + 2,
        type: 'bot',
        message: response.data.response
      };
      
      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      const errorResponse = {
        id: messages.length + 2,
        type: 'bot',
        message: 'Sorry, something went wrong. Please try again.'
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chatbot-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">💬 Chat with Sarah</h1>
          <p className="page-subtitle">Your friendly WattWheels assistant is here to help with everything electric cars! ⚡🚗</p>
        </div>
        
        <div className="chatbot-container">
          <div className="chat-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`message ${msg.type}`}>
                <div className="message-content">
                  {msg.message}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="message bot">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <div className="chat-input">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
              placeholder="Ask me about prices, features, delivery, financing... anything!"
              className="form-control"
              disabled={isLoading}
            />
            <button 
              onClick={handleSendMessage} 
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? '💭 Thinking...' : '💬 Send'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot; 