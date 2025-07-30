import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import '../styles/FloatingChatbot.css';

const FloatingChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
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
    if (!inputMessage.trim() || isLoading) {
      return;
    }

    const userMessage = { id: Date.now(), type: 'user', message: inputMessage };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const typingDelay = Math.random() * 1000 + 1000;
      await new Promise(resolve => setTimeout(resolve, typingDelay));

      const response = await axios.post('/api/chatbot', { message: userMessage.message });
      
      const responseLength = response.data.response.length;
      const typingTime = Math.min(responseLength * 30, 3000);
      await new Promise(resolve => setTimeout(resolve, typingTime));

      const botMessage = { id: Date.now() + 1, type: 'bot', message: response.data.response };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = { id: Date.now() + 1, type: 'bot', message: 'Sorry, something went wrong. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="floating-chatbot">
      <div className={`chatbot-popup ${isOpen ? 'open' : ''}`}>
        <div className="chatbot-header">
          <h3 className="chatbot-title">💬 Sarah - WattWheels Assistant</h3>
          <button className="chatbot-close" onClick={() => setIsOpen(false)}>×</button>
        </div>
        
        <div className="chatbot-body">
          {messages.map(msg => (
            <div key={msg.id} className={`chat-message ${msg.type}`}>
              <div className={`message-bubble ${msg.type}`}>
                {msg.message}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="chat-message bot">
              <div className="message-bubble bot">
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
        
        <div className="chatbot-input">
          <input
            type="text"
            className="input-field"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
            placeholder="Ask me anything about electric cars..."
            disabled={isLoading}
          />
          <button className="send-button" onClick={handleSendMessage} disabled={isLoading}>
            {isLoading ? '💭' : '➤'}
          </button>
        </div>
      </div>
      
      <button className="chatbot-toggle" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? '×' : '💬'}
        {!isOpen && <div className="status-indicator"></div>}
      </button>
    </div>
  );
};

export default FloatingChatbot; 