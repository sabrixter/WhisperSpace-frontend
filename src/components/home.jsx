import {
    getconvos,
    createConvo,
    getpendingrequests,
    acceptRequest,
    declineRequest,
    createroom,
    joinroom
} from '../api'

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserSearch } from './UserSearch'
import { Button } from '../Button'
import Conversation from './conversation'

export const Home = ({ sidebarOpen, setSidebarOpen }) => {
    const navigate = useNavigate()

    const [convos, setConvos] = useState([])
    const [pendingRequests, setPendingRequests] = useState([])
    const [selectedConvoId, setSelectedConvoId] = useState(null)

    const [showForm, setShowForm] = useState(false)
    const [showRoomForm, setShowRoomForm] = useState(false)
    const [showJoinRoomForm, setShowJoinRoomForm] = useState(false)
    const [roomName, setRoomName] = useState('')
    const [customname, setCustomName] = useState('')
    const [roomCode, setRoomCode] = useState('')
    const [joinCustomName, setJoinCustomName] = useState('')
    const [roomLoading, setRoomLoading] = useState(false)
    const [joinRoomLoading, setJoinRoomLoading] = useState(false)
    const [roomError, setRoomError] = useState('')
    const [joinRoomError, setJoinRoomError] = useState('')

    const [participants, setParticipants] = useState([])
    const [conversationName, setConversationName] = useState('')

    useEffect(() => {
        const fetchConvos = async () => {
            try {
                const res = await getconvos()
                console.log('Convos fetched:', res.data)
                setConvos(res.data)
                // Auto-select first conversation if none selected
                if (res.data.length > 0 && !selectedConvoId) {
                    setSelectedConvoId(res.data[0].id)
                }
            } catch (err) {
                console.error('Error fetching conversations')
            }
        }

        fetchConvos()
    }, [])

    useEffect(() => {
        const fetchPendingRequests = async () => {
            try {
                const res = await getpendingrequests()
                console.log('Pending requests:', res.data)
                setPendingRequests(res.data)
            } catch (err) {
                console.error('Error fetching pending requests')
            }
        }
        fetchPendingRequests()
    }, [])

    const handleCreateConversation = async (e) => {
        e.preventDefault()

        const newConvoReq = {
            name: conversationName,
            participants: participants
        }

        console.log(newConvoReq)

        try {
            const res = await createConvo(newConvoReq)

            const newConvo = res.data
            setConvos(prev => [...prev, newConvo])
            setSelectedConvoId(newConvo.id)

            setParticipants([])
            setConversationName('')
            setShowForm(false)
        } catch (err) {
            console.error('Error creating conversation')
        }
    }

    const handleAddUser = (user) => {
        const exists = participants.some(
            p => (typeof p === 'string' ? p : p.username) === (typeof user === 'string' ? user : user.username)
        )

        if (!exists) {
            setParticipants(prev => [...prev, typeof user === 'string' ? user : user.username])
        }
    }

    const handleRemoveParticipant = (index) => {
        setParticipants(prev =>
            prev.filter((_, i) => i !== index)
        )
    }

    const handleCreateRoom = async (e) => {
        e.preventDefault()
        setRoomLoading(true)
        setRoomError('')

        try {
            const roomData = {
                CustomName: customname,
                RoomName: roomName
            }
            const res = await createroom(roomData)
            navigate(`/room`, { state: { roomCode: res.data.roomCode, roomName: res.data.roomName, senderCustomName: customname, roomType: "created" } })
            console.log('Room created:', res.data)

            // Reset form
            setRoomName('')
            setShowRoomForm(false)

            // Optionally add the new room to the list
            if (res.data) {
                setConvos(prev => [...prev, res.data])
                setSelectedConvoId(res.data.id)
            }
        } catch (err) {
            console.error('Error creating room:', err)
            setRoomError(err.response?.data?.message || 'Failed to create room. Please try again.')
        } finally {
            setRoomLoading(false)
        }
    }

    const handleJoinRoom = async (e) => {
        e.preventDefault()
        setJoinRoomLoading(true)
        setJoinRoomError('')
        try {
            const formData = {
                roomCode: roomCode,
                CustomName: joinCustomName
            }
            const res = await joinroom(formData)
            navigate(`/room`, { state: { roomCode: roomCode, roomName: res.data, senderCustomName: joinCustomName, roomType: "joined" } })
            console.log('Room joined:', res.data)
            setJoinRoomLoading(false)
        } catch (err) {
            console.error('Error joining room:', err)
            setJoinRoomError(err.response?.data?.message || 'Failed to join room. Please try again.')
            setJoinRoomLoading(false)
        }
    }

    const handleSelectConversation = (convoId) => {
        console.log('Selected conversation:', convoId)
        setSelectedConvoId(convoId)
        // Close sidebar on mobile when conversation is selected
        if (window.innerWidth < 768) {
            setSidebarOpen(false)
        }
    }

    return (
        <div className="flex h-[calc(100vh-64px)] bg-background relative">
            {/* Mobile Overlay - Show when sidebar is open on mobile */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 md:hidden z-30"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Desktop Sidebar - Always visible on desktop */}
            <div className={`
                hidden md:flex
                w-96 flex-col glass border-r border-white/10 backdrop-blur-lg bg-white/[0.08]
                h-full z-40
            `}>

                {/* Sidebar Header */}
                <div className="border-b border-white/10 px-4 py-4">
                    <h2 className="text-lg font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Conversations</h2>
                </div>

                {/* Pending Requests Section */}
                <div className="border-b border-white/10">
                    <div className="px-4 py-3">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                            Pending Requests
                        </h3>
                    </div>

                    {pendingRequests.length > 0 ? (
                        <div className="space-y-1 px-2">
                            {pendingRequests.map(req => (
                                <div
                                    key={req.convoid}
                                    className="rounded-lg p-3 glass border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300"
                                >
                                    <p className="text-sm font-medium">{req.convoname}</p>
                                    <p className="text-xs text-muted-foreground">from {req.createdby}</p>

                                    <div className="mt-2 flex gap-1">
                                        <Button
                                            variant="default"
                                            size="sm"
                                            className="h-7 flex-1 text-xs glass bg-gradient-to-r from-emerald-500/30 to-teal-500/30 border border-emerald-400/50 hover:from-emerald-500/50 hover:to-teal-500/50"
                                            onClick={() => handleAcceptRequest(req.convoid)}
                                        >
                                            Accept
                                        </Button>

                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            className="h-7 flex-1 text-xs glass bg-gradient-to-r from-red-500/30 to-pink-500/30 border border-red-400/50 hover:from-red-500/50 hover:to-pink-500/50"
                                            onClick={() => handleDeclineRequest(req.convoid)}
                                        >
                                            Decline
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="px-4 py-2 text-xs text-muted-foreground">No pending requests</p>
                    )}
                </div>

                {/* Conversations List */}
                <div className="flex-1 overflow-y-auto">
                    <div className="p-2 space-y-1">
                        {convos.length > 0 ? (
                            convos.map(convo => (
                                <button
                                    key={convo.convoid}
                                    onClick={() => handleSelectConversation(convo.convoid)}
                                    className={`w-full text-left rounded-lg px-3 py-2 transition-all duration-300 ${selectedConvoId === convo.convoid
                                        ? 'glass border border-blue-400/50 bg-gradient-to-r from-blue-500/30 to-purple-500/30 text-foreground shadow-lg shadow-blue-500/20'
                                        : 'hover:glass hover:border hover:border-white/20 hover:bg-white/5 text-foreground'
                                        }`}
                                >
                                    <p className="truncate font-medium text-sm">{convo.name}</p>
                                </button>
                            ))
                        ) : (
                            <p className="px-3 py-2 text-xs text-muted-foreground">No conversations yet</p>
                        )}
                    </div>
                </div>

                {/* Create Conversation Button */}
                <div className="border-t border-white/10 p-4">
                    <Button
                        onClick={() => setShowForm(!showForm)}
                        className={`w-full glass border transition-all duration-300 ${showForm
                                ? 'bg-white/10 border-white/20 hover:bg-white/20'
                                : 'bg-gradient-to-r from-blue-500/30 to-purple-500/30 border-blue-400/50 hover:from-blue-500/50 hover:to-purple-500/50'
                            }`}
                    >
                        {showForm ? '❌ Cancel' : '➕ New Conversation'}
                    </Button>
                </div>

                {/* Create/Join Room Buttons */}
                <div className="border-t border-white/10 p-4 space-y-3">
                    <Button
                        onClick={() => setShowRoomForm(!showRoomForm)}
                        className={`w-full glass border transition-all duration-300 ${showRoomForm
                                ? 'bg-white/10 border-white/20 hover:bg-white/20'
                                : 'bg-gradient-to-r from-amber-500/30 to-orange-500/30 border-amber-400/50 hover:from-amber-500/50 hover:to-orange-500/50'
                            }`}
                    >
                        {showRoomForm ? '❌ Cancel' : '➕ Create Room'}
                    </Button>

                    <Button
                        onClick={() => setShowJoinRoomForm(!showJoinRoomForm)}
                        className={`w-full glass border transition-all duration-300 ${showJoinRoomForm
                                ? 'bg-white/10 border-white/20 hover:bg-white/20'
                                : 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400/50 hover:from-cyan-500/50 hover:to-blue-500/50'
                            }`}
                    >
                        {showJoinRoomForm ? '❌ Cancel' : '🚪 Join Room'}
                    </Button>
                </div>
            </div>

            {/* Mobile Sidebar - Fixed overlay (not part of flex layout) */}
            {sidebarOpen && (
                <div className={`
                    md:hidden
                    fixed top-16 left-0 w-96 h-[calc(100vh-64px)]
                    flex flex-col glass border-r border-white/10 backdrop-blur-lg bg-white/[0.08]
                    z-40
                `}>

                    {/* Sidebar Header */}
                    <div className="border-b border-white/10 px-4 py-4">
                        <h2 className="text-lg font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Conversations</h2>
                    </div>

                    {/* Pending Requests Section */}
                    <div className="border-b border-white/10">
                        <div className="px-4 py-3">
                            <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                                Pending Requests
                            </h3>
                        </div>

                        {pendingRequests.length > 0 ? (
                            <div className="space-y-1 px-2">
                                {pendingRequests.map(req => (
                                    <div
                                        key={req.convoid}
                                        className="rounded-lg p-3 glass border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300"
                                    >
                                        <p className="text-sm font-medium">{req.convoname}</p>
                                        <p className="text-xs text-muted-foreground">from {req.createdby}</p>

                                        <div className="mt-2 flex gap-1">
                                            <Button
                                                variant="default"
                                                size="sm"
                                                className="h-7 flex-1 text-xs glass bg-gradient-to-r from-emerald-500/30 to-teal-500/30 border border-emerald-400/50 hover:from-emerald-500/50 hover:to-teal-500/50"
                                                onClick={() => handleAcceptRequest(req.convoid)}
                                            >
                                                Accept
                                            </Button>

                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                className="h-7 flex-1 text-xs glass bg-gradient-to-r from-red-500/30 to-pink-500/30 border border-red-400/50 hover:from-red-500/50 hover:to-pink-500/50"
                                                onClick={() => handleDeclineRequest(req.convoid)}
                                            >
                                                Decline
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="px-4 py-2 text-xs text-muted-foreground">No pending requests</p>
                        )}
                    </div>

                    {/* Conversations List */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="p-2 space-y-1">
                            {convos.length > 0 ? (
                                convos.map(convo => (
                                    <button
                                        key={convo.convoid}
                                        onClick={() => handleSelectConversation(convo.convoid)}
                                        className={`w-full text-left rounded-lg px-3 py-2 transition-all duration-300 ${selectedConvoId === convo.convoid
                                            ? 'glass border border-blue-400/50 bg-gradient-to-r from-blue-500/30 to-purple-500/30 text-foreground shadow-lg shadow-blue-500/20'
                                            : 'hover:glass hover:border hover:border-white/20 hover:bg-white/5 text-foreground'
                                        }`}
                                    >
                                        <p className="truncate font-medium text-sm">{convo.name}</p>
                                    </button>
                                ))
                            ) : (
                                <p className="px-3 py-2 text-xs text-muted-foreground">No conversations yet</p>
                            )}
                        </div>
                    </div>

                    {/* Create Conversation Button */}
                    <div className="border-t border-white/10 p-4">
                        <Button
                            onClick={() => setShowForm(!showForm)}
                            className={`w-full glass border transition-all duration-300 ${showForm
                                    ? 'bg-white/10 border-white/20 hover:bg-white/20'
                                    : 'bg-gradient-to-r from-blue-500/30 to-purple-500/30 border-blue-400/50 hover:from-blue-500/50 hover:to-purple-500/50'
                                }`}
                        >
                            {showForm ? '❌ Cancel' : '➕ New Conversation'}
                        </Button>
                    </div>

                    {/* Create/Join Room Buttons */}
                    <div className="border-t border-white/10 p-4 space-y-3">
                        <Button
                            onClick={() => setShowRoomForm(!showRoomForm)}
                            className={`w-full glass border transition-all duration-300 ${showRoomForm
                                    ? 'bg-white/10 border-white/20 hover:bg-white/20'
                                    : 'bg-gradient-to-r from-amber-500/30 to-orange-500/30 border-amber-400/50 hover:from-amber-500/50 hover:to-orange-500/50'
                                }`}
                        >
                            {showRoomForm ? '❌ Cancel' : '➕ Create Room'}
                        </Button>

                        <Button
                            onClick={() => setShowJoinRoomForm(!showJoinRoomForm)}
                            className={`w-full glass border transition-all duration-300 ${showJoinRoomForm
                                    ? 'bg-white/10 border-white/20 hover:bg-white/20'
                                    : 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400/50 hover:from-cyan-500/50 hover:to-blue-500/50'
                                }`}
                        >
                            {showJoinRoomForm ? '❌ Cancel' : '🚪 Join Room'}
                        </Button>
                    </div>
                </div>
            )}

            {/* Main Chat Area */}
            <div className="flex-1 overflow-hidden">
                {selectedConvoId ? (
                    <Conversation convoId={selectedConvoId} />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <div className="text-center">
                            <p className="text-lg font-medium text-foreground">Select a conversation to start</p>
                            <p className="text-sm text-muted-foreground">Choose from the list on the left</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Room Creation Modal */}
            {showRoomForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md glass border border-white/10 rounded-2xl">
                        <div className="p-8">
                            {/* Header */}
                            <div className="text-center mb-8">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent mb-2">
                                    Go Anonymous
                                </h1>
                                <p className="text-muted-foreground">
                                    Create Rooms for anonymous chatting. No usernames, just pure conversation.
                                </p>
                            </div>

                            {/* Error Message */}
                            {roomError && (
                                <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/50">
                                    <p className="text-sm text-destructive">{roomError}</p>
                                </div>
                            )}

                            {/* Form */}
                            <form onSubmit={handleCreateRoom} className="space-y-4">
                                <div>
                                    <label htmlFor="room-name" className="block text-sm font-medium mb-2">
                                        Room Name
                                    </label>
                                    <input
                                        id="room-name"
                                        type="text"
                                        placeholder="Enter a custom name for your room"
                                        value={roomName}
                                        onChange={(e) => {
                                            setRoomName(e.target.value)
                                            setRoomError('')
                                        }}
                                        required
                                        disabled={roomLoading}
                                        className="w-full rounded-md border border-input bg-card text-foreground px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                                    />
                                    <label htmlFor="custom-name" className="block text-sm font-medium mb-2 mt-2">
                                        Custom Name
                                    </label>
                                    <input
                                        id="custom-name"
                                        type="text"
                                        placeholder="Enter a custom name for yourself"
                                        value={customname}
                                        onChange={(e) => {
                                            setCustomName(e.target.value)
                                            setRoomError('')
                                        }}
                                        required
                                        disabled={roomLoading}
                                        className="w-full rounded-md border border-input bg-card text-foreground px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={roomLoading}
                                >
                                    {roomLoading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <span className="animate-spin">⏳</span>
                                            Creating...
                                        </span>
                                    ) : (
                                        'Create'
                                    )}
                                </Button>
                            </form>

                            {/* Close Button */}
                            <div className="mt-6">
                                <button
                                    onClick={() => {
                                        setShowRoomForm(false)
                                        setRoomName('')
                                        setRoomError('')
                                    }}
                                    disabled={roomLoading}
                                    className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Join Room Modal */}
            {showJoinRoomForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md glass border border-white/10 rounded-2xl">
                        <div className="p-8">
                            {/* Header */}
                            <div className="text-center mb-8">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent mb-2">
                                    Join Room
                                </h1>
                                <p className="text-muted-foreground">
                                    Enter a room code to join an anonymous chatting room.
                                </p>
                            </div>

                            {/* Error Message */}
                            {joinRoomError && (
                                <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/50">
                                    <p className="text-sm text-destructive">{joinRoomError}</p>
                                </div>
                            )}

                            {/* Form */}
                            <form onSubmit={handleJoinRoom} className="space-y-4">
                                <div>
                                    <label htmlFor="room-code" className="block text-sm font-medium mb-2">
                                        Room Code
                                    </label>
                                    <input
                                        id="room-code"
                                        type="text"
                                        placeholder="Enter the room code"
                                        value={roomCode}
                                        onChange={(e) => {
                                            setRoomCode(e.target.value)
                                            setJoinRoomError('')
                                        }}
                                        required
                                        disabled={joinRoomLoading}
                                        className="w-full rounded-md border border-input bg-card text-foreground px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="join-custom-name" className="block text-sm font-medium mb-2">
                                        Custom Name
                                    </label>
                                    <input
                                        id="join-custom-name"
                                        type="text"
                                        placeholder="Enter a custom name for yourself"
                                        value={joinCustomName}
                                        onChange={(e) => {
                                            setJoinCustomName(e.target.value)
                                            setJoinRoomError('')
                                        }}
                                        required
                                        disabled={joinRoomLoading}
                                        className="w-full rounded-md border border-input bg-card text-foreground px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={joinRoomLoading}
                                >
                                    {joinRoomLoading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <span className="animate-spin">⏳</span>
                                            Joining...
                                        </span>
                                    ) : (
                                        'Join'
                                    )}
                                </Button>
                            </form>

                            {/* Close Button */}
                            <div className="mt-6">
                                <button
                                    onClick={() => {
                                        setShowJoinRoomForm(false)
                                        setRoomCode('')
                                        setJoinCustomName('')
                                        setJoinRoomError('')
                                    }}
                                    disabled={joinRoomLoading}
                                    className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Conversation Creation Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md glass border border-white/10 rounded-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-8">
                            {/* Header */}
                            <div className="text-center mb-8">
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent mb-2">
                                    Create Conversation
                                </h1>
                                <p className="text-muted-foreground">
                                    Start a new conversation with friends
                                </p>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleCreateConversation} className="space-y-4">
                                {/* Conversation Name Input */}
                                <div>
                                    <label htmlFor="convo-name" className="block text-sm font-medium mb-2">
                                        Conversation Name
                                    </label>
                                    <input
                                        id="convo-name"
                                        type="text"
                                        placeholder="Enter conversation name"
                                        value={conversationName}
                                        onChange={(e) => setConversationName(e.target.value)}
                                        required
                                        className="w-full rounded-md border border-input bg-card text-foreground px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    />
                                </div>

                                {/* User Search */}
                                <div>
                                    <label className="block text-sm font-medium mb-2">Add Participants</label>
                                    <UserSearch onSelect={handleAddUser} />
                                </div>

                                {/* Participants List - Show in same card with pills */}
                                {participants.length > 0 && (
                                    <div className="glass border border-white/10 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg p-3">
                                        <h4 className="text-xs font-semibold mb-3 text-muted-foreground uppercase">Participants ({participants.length})</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {participants.map((p, idx) => (
                                                <div
                                                    key={idx}
                                                    className="inline-flex items-center gap-2 glass border border-blue-400/40 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full px-3 py-1 text-sm text-foreground hover:from-blue-500/30 hover:to-purple-500/30 transition-all duration-200"
                                                >
                                                    <span className="font-medium">{typeof p === 'string' ? p : p.username}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveParticipant(idx)}
                                                        className="ml-1 hover:text-red-400 transition-colors font-bold text-base leading-none"
                                                        aria-label={`Remove ${typeof p === 'string' ? p : p.username}`}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Form Actions */}
                                <div className="flex gap-3 pt-4">
                                    <Button
                                        type="submit"
                                        className="flex-1"
                                    >
                                        Create
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            setShowForm(false)
                                            setParticipants([])
                                            setConversationName('')
                                        }}
                                        className="flex-1"
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}