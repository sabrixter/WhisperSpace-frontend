import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";

import { getChatMessages } from "../api";
import { Button } from "../Button";
import { ChatBubble } from "../ChatBubble";

function Chat({ convoId, username }) {
    const [messages, setMessages] = useState([]);
    const [messageText, setMessageText] = useState("");
    const [currentUsername, setCurrentUsername] = useState("");
    const messagesEndRef = useRef(null);

    const clientRef = useRef(null);
    
    // Get current username from localStorage or prop
    useEffect(() => {
        const storedUsername = localStorage.getItem('username') || username;
        console.log('Current username set to:', storedUsername);
        setCurrentUsername(storedUsername);
    }, [username]);
    
    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Fetch existing messages
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                console.log(convoId, username);
                console.log("Fetching messages for convoId:", convoId);
                const res = await getChatMessages(convoId);
                console.log('Fetched messages:', res.data);
                setMessages(res.data);
            } catch (err) {
                console.error("Error fetching messages", err);
            }
        };

        if (convoId) {
            fetchMessages();
        }
    }, [convoId]);

    // WebSocket connection
    useEffect(() => {
        if (!convoId) return;
        

        const client = new Client({
            
            brokerURL: "wss://whisperspace-9esc.onrender.com/ws",
            reconnectDelay: 5000,

            debug: (str) => {
                console.log(str);
            },

            onConnect: () => {
                console.log("Connected");

                client.subscribe(
                    `/topic/conversations/${convoId}`,
                    (message) => {
                        const receivedMessage = JSON.parse(message.body);
                        console.log('Received message:', receivedMessage);

                        setMessages((prev) => {
                            const exists = prev.some(
                                (m) => m.id === receivedMessage.id
                            );

                            if (exists) return prev;

                            return [...prev, receivedMessage];
                        });
                    }
                );
            },

            onStompError: (frame) => {
                console.error("Broker error:", frame.headers["message"]);
                console.error("Details:", frame.body);
            },
        });

        client.activate();

        clientRef.current = client;

        return () => {
            client.deactivate();
        };
    }, [convoId]);

    const handleSendMessage = (e) => {
        e.preventDefault();

        if (!messageText.trim()) return;

        const payload = {
            conversationId: Number(convoId),
            sender: currentUsername,
            message: messageText,
        };

        console.log('Sending message with sender:', currentUsername);

        clientRef.current.publish({
            destination: "/app/chat.conversation.send",
            body: JSON.stringify(payload),
        });

        setMessageText("");
    };

    const isCurrentUserMessage = (sender) => {
        const senderLower = (sender || "").toLowerCase().trim();
        const usernameLower = (currentUsername || "").toLowerCase().trim();
        const match = senderLower === usernameLower;
        // console.log(`Comparing sender "${senderLower}" with user "${usernameLower}": ${match}`);
        return match;
    };

    return (
        <div className="flex h-full flex-col bg-background">
            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto space-y-4 p-6">
                {messages.length > 0 ? (
                    messages.map((msg, index) => {
                        const isOwnMessage = isCurrentUserMessage(msg.username || msg.sender);
                        const senderName = msg.sender || msg.username;
                        const messageContent = msg.message || msg.content;

                        return (
                            <div
                                key={msg.id || index}
                                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} gap-2`}
                            >
                                <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'} max-w-xs lg:max-w-md xl:max-w-lg`}>
                                    {!isOwnMessage && (
                                        <p className="text-xs font-semibold text-muted-foreground px-4 py-1">
                                            {senderName}
                                        </p>
                                    )}
                                    <ChatBubble
                                        variant={isOwnMessage ? 'own' : 'other'}
                                        surface={isOwnMessage ? 'elevated' : 'default'}
                                    >
                                        {messageContent}
                                    </ChatBubble>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="border-t border-border bg-background p-6">
                <form
                    onSubmit={handleSendMessage}
                    className="flex gap-3"
                >
                    <input
                        type="text"
                        value={messageText}
                        onChange={(e) =>
                            setMessageText(e.target.value)
                        }
                        placeholder="Type a message..."
                        className="flex-1 rounded-full border border-border bg-card text-foreground px-5 py-3 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                    />

                    <Button
                        type="submit"
                        disabled={!messageText.trim()}
                        className="rounded-full px-6 py-3"
                    >
                        Send
                    </Button>
                </form>
            </div>
        </div>
    );
}

export default Chat;