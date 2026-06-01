import {login, register} from '../api'
import {createroom, joinroom} from '../api'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../Button'
import { Input } from '../Input'
import { cn } from '../cn'

export const Auth = () => {
    const [isLogin, setIsLogin] = useState(true)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    })
    
    // Room form states
    const [showJoinRoomForm, setShowJoinRoomForm] = useState(false)
    const [roomName, setRoomName] = useState('')
    const [customname, setCustomName] = useState('')
    const [roomCode, setRoomCode] = useState('')
    const [joinCustomName, setJoinCustomName] = useState('')
    const [roomLoading, setRoomLoading] = useState(false)
    const [roomError, setRoomError] = useState('')
    
    const navigate = useNavigate()

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
        setError('')
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        if (isLogin) {
            login(formData)
                .then((res) => {
                    localStorage.setItem('token', res.data.token)
                    localStorage.setItem('username', res.data.username)
                    navigate('/home')
                })
                .catch((err) => {
                    setError(err.response?.data?.message || 'Login failed. Please try again.')
                    console.log(err)
                })
                .finally(() => setLoading(false))
        } else {
            register(formData)
                .then((res) => {
                    localStorage.setItem('token', res.data.token)
                    localStorage.setItem('username', res.data.username)
                    navigate('/home')
                })
                .catch((err) => {
                    setError(err.response?.data?.message || 'Registration failed. Please try again.')
                    console.log(err)
                })
                .finally(() => setLoading(false))
        }
    }

    const handleCreateRoom = async (e) => {
        e.preventDefault()
        setRoomLoading(true)
        setRoomError('')

        try {
            const res = await createroom({ RoomName: roomName, CustomName: customname })
            console.log('Room created:', res.data)
            navigate(`/room`, { state: { roomCode: res.data.roomCode, roomName: res.data.roomName, senderCustomName: customname, roomType: "created" } })
            setRoomName('')
            setCustomName('')
            setRoomError('')
            // Navigate to room or show success
            alert('Room created successfully!')
        } catch (err) {
            setRoomError(err.response?.data?.message || 'Failed to create room')
            console.error('Create room error:', err)
        } finally {
            setRoomLoading(false)
        }
    }

    const handleJoinRoom = async (e) => {
        e.preventDefault()
        setRoomLoading(true)
        setRoomError('')

        try {
            const res = await joinroom({ roomCode: roomCode, CustomName: joinCustomName })
            console.log('Joined room:', res.data)
            navigate(`/room`, { state: { roomCode: roomCode, roomName: res.data, senderCustomName: joinCustomName, roomType: "joined" } })
            setRoomCode('')
            setJoinCustomName('')
            setRoomError('')
            // Navigate to room or show success
            alert('Joined room successfully!')
        } catch (err) {
            setRoomError(err.response?.data?.message || 'Failed to join room')
            console.error('Join room error:', err)
        } finally {
            setRoomLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-card to-background p-4">
            {/* Background gradient blur */}
            <div className="absolute inset-0 -z-10">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>

            <div className="flex gap-6 flex-col md:flex-row w-full max-w-4xl">
                {/* Auth Card - Left Side */}
                <div className="w-full md:max-w-md glass border border-white/10">
                    <div className="p-8">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent mb-2">
                                WhisperSpace
                            </h1>
                            <p className="text-muted-foreground">
                                {isLogin ? 'Welcome back' : 'Create your account'}
                            </p>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/50">
                                <p className="text-sm text-destructive">{error}</p>
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium mb-2">
                                    Username
                                </label>
                                <Input
                                    id="username"
                                    type="text"
                                    name="username"
                                    placeholder="Enter your username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                    disabled={loading}
                                />
                            </div>

                            {!isLogin && (
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium mb-2">
                                        Email
                                    </label>
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required={!isLogin}
                                        disabled={loading}
                                    />
                                </div>
                            )}

                            <div>
                                <label htmlFor="password" className="block text-sm font-medium mb-2">
                                    Password
                                </label>
                                <Input
                                    id="password"
                                    type="password"
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={loading}
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <span className="animate-spin">⏳</span>
                                        {isLogin ? 'Logging in...' : 'Registering...'}
                                    </span>
                                ) : (
                                    isLogin ? 'Login' : 'Register'
                                )}
                            </Button>
                        </form>

                        {/* Toggle Button */}
                        <div className="mt-6">
                            <button
                                onClick={() => {
                                    setIsLogin(!isLogin)
                                    setError('')
                                }}
                                disabled={loading}
                                className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                            >
                                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                                <span className="text-primary font-semibold hover:underline">
                                    {isLogin ? 'Register' : 'Login'}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Room Card - Right Side */}
                <div className="w-full md:max-w-md glass border border-white/10">
                    <div className="p-8">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent mb-2">
                                {showJoinRoomForm ? 'Join Room' : 'Create Room'}
                            </h1>
                            <p className="text-muted-foreground">
                                {showJoinRoomForm ? 'Enter room code to join' : 'Go Anonymous'}
                            </p>
                        </div>

                        {/* Error Message */}
                        {roomError && (
                            <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/50">
                                <p className="text-sm text-destructive">{roomError}</p>
                            </div>
                        )}

                        {/* Create Room Form */}
                        {!showJoinRoomForm && (
                            <form onSubmit={handleCreateRoom} className="space-y-4">
                                <div>
                                    <label htmlFor="room-name" className="block text-sm font-medium mb-2">
                                        Room Name
                                    </label>
                                    <Input
                                        id="room-name"
                                        type="text"
                                        placeholder="Enter room name"
                                        value={roomName}
                                        onChange={(e) => {
                                            setRoomName(e.target.value)
                                            setRoomError('')
                                        }}
                                        required
                                        disabled={roomLoading}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="custom-name" className="block text-sm font-medium mb-2">
                                        Custom Name
                                    </label>
                                    <Input
                                        id="custom-name"
                                        type="text"
                                        placeholder="Enter your name"
                                        value={customname}
                                        onChange={(e) => {
                                            setCustomName(e.target.value)
                                            setRoomError('')
                                        }}
                                        required
                                        disabled={roomLoading}
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={roomLoading}
                                >
                                    {roomLoading ? (
                                        <span className="flex items-center gap-2">
                                            <span className="animate-spin">⏳</span>
                                            Creating...
                                        </span>
                                    ) : (
                                        'Create'
                                    )}
                                </Button>
                            </form>
                        )}

                        {/* Join Room Form */}
                        {showJoinRoomForm && (
                            <form onSubmit={handleJoinRoom} className="space-y-4">
                                <div>
                                    <label htmlFor="room-code" className="block text-sm font-medium mb-2">
                                        Room Code
                                    </label>
                                    <Input
                                        id="room-code"
                                        type="text"
                                        placeholder="Enter room code"
                                        value={roomCode}
                                        onChange={(e) => {
                                            setRoomCode(e.target.value)
                                            setRoomError('')
                                        }}
                                        required
                                        disabled={roomLoading}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="join-custom-name" className="block text-sm font-medium mb-2">
                                        Custom Name
                                    </label>
                                    <Input
                                        id="join-custom-name"
                                        type="text"
                                        placeholder="Enter your name"
                                        value={joinCustomName}
                                        onChange={(e) => {
                                            setJoinCustomName(e.target.value)
                                            setRoomError('')
                                        }}
                                        required
                                        disabled={roomLoading}
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={roomLoading}
                                >
                                    {roomLoading ? (
                                        <span className="flex items-center gap-2">
                                            <span className="animate-spin">⏳</span>
                                            Joining...
                                        </span>
                                    ) : (
                                        'Join'
                                    )}
                                </Button>
                            </form>
                        )}

                        {/* Toggle Form Link */}
                        <div className="mt-6">
                            <button
                                onClick={() => {
                                    setShowJoinRoomForm(!showJoinRoomForm)
                                    setRoomError('')
                                }}
                                disabled={roomLoading}
                                className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                            >
                                {showJoinRoomForm ? 'Want to create a room? ' : 'Want to join a room? '}
                                <span className="text-primary font-semibold hover:underline">
                                    {showJoinRoomForm ? 'Create Room' : 'Join Room'}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}