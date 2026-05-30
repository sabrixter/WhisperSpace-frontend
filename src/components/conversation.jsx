import { useState, useEffect } from 'react'
import { getconvodetails } from '../api'
import Chat from './chat'

export const Conversation = ({ convoId}) => {
    const [conversation, setConversation] = useState(null)
    const [showParticipants, setShowParticipants] = useState(false)

    useEffect(() => {
        const fetchConversationDetails = async () => {
            try {
                const res = await getconvodetails(convoId)
                setConversation(res.data)
                // console.log(res.data)
            } catch (err) {
                console.error('Error fetching conversation details')
            }
        }
        fetchConversationDetails()
    }, [convoId])

    if (!conversation) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">Loading conversation...</p>
            </div>
        )
    }

    const creator = conversation.createdBy ?? conversation.createdby
    const participants = Array.from(
        new Set([...(conversation.participants || []), creator].filter(Boolean))
    )

    return (
        <div className="flex h-full flex-col">
            {/* Conversation Header */}
            <div className="border-b border-border bg-card px-6 py-4 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">{conversation.name}</h1>
                        {/* <p className="text-sm text-muted-foreground">: {conversation.id}</p> */}
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowParticipants(true)}
                        className="rounded-full border border-border px-3 py-1 text-sm font-medium transition hover:bg-accent"
                    >
                        &gt;
                    </button>
                </div>
            </div>

            {showParticipants && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-[1rem] bg-card p-6 shadow-lg">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">Participants</h2>
                            <button
                                type="button"
                                onClick={() => setShowParticipants(false)}
                                className="text-sm font-medium text-primary"
                            >
                                Close
                            </button>
                        </div>
                        <ul className="space-y-2">
                            {participants.map((participant) => (
                                <li
                                    key={participant}
                                    className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
                                >
                                    <span>{participant}</span>
                                    {participant === creator && <span>👑</span>}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Chat Area */}
            <div className="flex-1 overflow-hidden">
                <Chat convoId={convoId} username={localStorage.getItem('username')} />
            </div>
        </div>
    )
}

export default Conversation