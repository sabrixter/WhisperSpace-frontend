import axios from 'axios'

const API = axios.create({
    baseURL: 'https://whisperspace-9esc.onrender.com/api'
})

API.interceptors.request.use((req) => {
    if (localStorage.getItem('token')) {
        req.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
    }
    return req;
})

export const register = (formData) => API.post('/auth/register', formData)
export const login = (formData) => API.post('/auth/login', formData)
export const getUser = (query) => API.get('/auth/users/search', { params: { query } })

export const getconvos = () => API.get(`/conversations`)
export const createConvo = (convoreq) => API.post('/conversations', convoreq)
export const createRoom = (roomData) => API.post('/rooms', roomData)
export const getconvodetails = (convoId) => API.get(`/conversations/${convoId}`)
export const getpendingrequests = () => API.get('/conversations/requests')
export const acceptRequest = (convoid) => API.patch(`/conversations/accept_request`, null, { params: { convoid } })
export const declineRequest = (convoid) => API.patch(`/conversations/decline_request`, null, { params: { convoid } })

export const getChatMessages = (convoid) => API.get(`/chats`, { params: { convoid } })

export const createroom = (roomData) => API.post('/room/create', roomData)
export const joinroom = (formData) => API.post(`/room/join`, formData)
export const endsession = (roomcode) => API.delete(`/room`, { params: { roomcode } })
export const leaveroom = (roomcode, name) => API.post(`/room/leave`, null, { params: { roomcode, name } })