import { useState, useEffect } from 'react'
import { getUser } from '../api'
import { Input } from "../Input"

export const UserSearch = ({ onSelect }) => {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (!query.trim()) {
            setResults([])
            return
        }

        const delay = setTimeout(async () => {
            try {
                setLoading(true)
                const res = await getUser(query)
                setResults(res.data)
                console.log(res.data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }, 300) // debounce delay

        return () => clearTimeout(delay)
    }, [query])

    return (
        <div className="relative">
            <input
                type="text"
                placeholder="Search username..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-md border border-input bg-card text-foreground px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />

            {loading && <div className="text-xs text-muted-foreground mt-2">Loading...</div>}

            {results.length > 0 && (
                <ul className="absolute top-full left-0 right-0 mt-1 z-50 glass border border-white/20 bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-xl rounded-lg shadow-xl list-none p-0 m-0 max-h-48 overflow-y-auto">
                    {results.map(user => (
                        <li
                            key={user.id}
                            className="px-3 py-2 cursor-pointer hover:bg-white/10 transition-colors duration-200 text-foreground text-sm font-medium border-b border-white/5 last:border-b-0"
                            onClick={() => {
                                onSelect(user)
                                setQuery('')
                                setResults([])
                            }}
                        >
                            {user.username}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}