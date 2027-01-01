import { useContext } from 'react'
import { NoteContext } from '@/context'
import { removeNote, storeNewNotes, storeNote } from '@/utils'

export function useNotes() {
    const { notes, setNotes, paramId, setParamId } = useContext(NoteContext)

    const saveNotes = (items) => {
        setNotes((prev) => [...items, ...prev])
        return storeNewNotes(items)
    }

    const saveNote = (note) => saveNotes([note])

    const deleteNote = (id) => {
        setNotes((prev) => prev.filter((note) => note.id !== id))
        removeNote(id)
    }

    const updateNote = (note) => {
        setNotes((prev) => prev.map((n) => n.id === note.id ? note : n))
        storeNote(note)
    }

    const getNote = (id) => {
        return notes.find((note) => note.id === id) || {}
    }

    return {
        notes,
        getNote,
        saveNote,
        saveNotes,
        deleteNote,
        updateNote,
        paramId,
        setParamId
    }
}
