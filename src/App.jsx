import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Auth } from './components/auth'
import { Room } from './components/room'
import { Home } from './components/home'
import './App.css'
import Navbar from './components/navbar'
import { ThemeProvider } from './ThemeContext'


function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="bg-background text-foreground min-h-screen">
          <Navbar />
          <main className="pt-16">
            <Routes>
              <Route path="/" element={<Auth />} />
              <Route path="/home" element={<Home />} />
              <Route path="/room" element={<Room />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ThemeProvider>
  )
}

export default App
