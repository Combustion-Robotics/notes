import { createContext, useState } from 'react'

export const NoteContext = createContext()

export function NoteProvider({ initialData, children }) {
    const [notes, setNotes] = useState(initialData.notes)
    const [categories, setCategories] = useState(initialData.categories)
    const [trash, setTrash] = useState(initialData.trash)
    const [paramId, setParamId] = useState('')

    return (
        <NoteContext.Provider
            value={{
                notes,
                setNotes,
                categories,
                setCategories,
                trash,
                setTrash,
                paramId,
                setParamId
            }}
        >
            {children}
        </NoteContext.Provider>
    )
}
