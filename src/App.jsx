import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Auth } from './components/auth'
import { Room } from './components/room'
import { Home } from './components/home'
import './App.css'
import Navbar from './components/navbar'
import { ThemeProvider } from './ThemeContext'


function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <ThemeProvider>
      <Router>
        <div className="bg-background text-foreground min-h-screen">
          <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <main className="pt-16">
            <Routes>
              <Route path="/" element={<Auth />} />
              <Route path="/home" element={<Home sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />} />
              <Route path="/room" element={<Room />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ThemeProvider>
  )
}

export default App
