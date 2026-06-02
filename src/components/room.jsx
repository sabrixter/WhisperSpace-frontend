import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import { Button } from "../Button";
import { ChatBubble } from "../ChatBubble";
import {endsession, leaveroom} from "../api";
import { useNavigate, useLocation } from "react-router-dom";

export const Room = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const roomCode = location.state?.roomCode;
    const roomName = location.state?.roomName;
    const senderCustomName = location.state?.senderCustomName;
    const roomType = location.state?.roomType || "joined";
    
    console.log('Room component loaded with senderCustomName:', senderCustomName);
    
    const [messages, setMessages] = useState([]);
    const [messageText, setMessageText] = useState("");
    const [exiting, setExiting] = useState(false);
    const messagesEndRef = useRef(null);
    const clientRef = useRef(null);
    
    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // WebSocket connection
    useEffect(() => {
        if (!roomCode) return;
        
        const client = new Client({
            
            brokerURL: "wss://whisperspace-9esc.onrender.com/ws",
            reconnectDelay: 5000,

            debug: (str) => {
                console.log(str);
            },

            onConnect: () => {
                console.log("Connected to room:", roomCode);

                client.subscribe(
                    `/topic/rooms/${roomCode}`,
                    (message) => {
                        const receivedMessage = JSON.parse(message.body);
                        console.log('Received message in room:', receivedMessage);

                        setMessages((prev) => [...prev, receivedMessage]);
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
    }, [roomCode]);

    const handleSendMessage = (e) => {
        e.preventDefault();

        if (!messageText.trim()) return;

        const payload = {
            roomcode: roomCode,
            SenderCustomname: senderCustomName,
            message: messageText,
            timestamp: new Date().toISOString(),
        };

        console.log('Sending room message:', payload);

        clientRef.current.publish({
            destination: "/app/chat.room.send",
            body: JSON.stringify(payload),
        });

        setMessageText("");
    };

    const   isCurrentUserMessage = (senderName) => {
        const senderLower = (senderName || "").toLowerCase().trim();
        const usernameLower = (senderCustomName || "").toLowerCase().trim();
        const match = senderLower === usernameLower;
        console.log(`Comparing sender "${senderName}" with user "${senderCustomName}": ${match}`);
        return match;
    };

    const handleEndSession = async () => {
        setExiting(true);
        try {
            await endsession(roomCode);
            console.log('Session ended');
            navigate(-1);
        } catch (err) {
            console.error('Error ending session:', err);
            alert('Failed to end session');
            setExiting(false);
        }
    };

    const handleLeaveRoom = async () => {
        setExiting(true);
        try {
            await leaveroom(roomCode, senderCustomName);
            console.log('Left room');
            navigate(-1);
        } catch (err) {
            console.error('Error leaving room:', err);
            alert('Failed to leave room');
            setExiting(false);
        }
    };

    return (
        <div className="flex h-full flex-col bg-background">
            {/* Room Header - Blurry Background */}
            <div className="glass border-b border-white/10 bg-gradient-to-r from-blue-500/10 to-purple-500/10 px-6 py-4">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            {roomName}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Room Code: <span className="font-mono font-semibold text-foreground">{roomCode}</span>
                        </p>
                    </div>

                    {/* Exit Button */}
                    {roomType === "created" ? (
                        <Button
                            onClick={handleEndSession}
                            disabled={exiting}
                            className="rounded-lg px-4 py-2 bg-gradient-to-r from-red-500/30 to-pink-500/30 border border-red-400/50 hover:from-red-500/50 hover:to-pink-500/50 transition-all"
                        >
                            {exiting ? '⏳ Ending...' : '🛑 End Session'}
                        </Button>
                    ) : (
                        <Button
                            onClick={handleLeaveRoom}
                            disabled={exiting}
                            className="rounded-lg px-4 py-2 bg-gradient-to-r from-orange-500/30 to-amber-500/30 border border-orange-400/50 hover:from-orange-500/50 hover:to-amber-500/50 transition-all"
                        >
                            {exiting ? '⏳ Leaving...' : '🚪 Leave Room'}
                        </Button>
                    )}
                </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto space-y-4 p-6">
                {messages.length > 0 ? (
                    messages.map((msg, index) => {
                        const isOwnMessage = isCurrentUserMessage(msg.SenderCustomname);

                        return (
                            <div
                                key={index}
                                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} gap-2`}
                            >
                                <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'} max-w-xs lg:max-w-md xl:max-w-lg`}>
                                    {!isOwnMessage && (
                                        <p className="text-xs font-semibold text-muted-foreground px-4 py-1">
                                            {msg.senderCustomname}
                                        </p>
                                    )}
                                    <ChatBubble
                                        variant={isOwnMessage ? 'own' : 'other'}
                                        surface={isOwnMessage ? 'elevated' : 'default'}
                                    >
                                        {msg.message}
                                    </ChatBubble>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <p className="text-muted-foreground">No messages yet. Start chatting!</p>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="border-t border-white/10 glass bg-gradient-to-r from-white/5 to-white/5 p-6">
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

export default Room;
