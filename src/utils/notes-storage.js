import AsyncStorage from '@react-native-async-storage/async-storage'
import { STORAGE_KEYS } from '@/constants'

// Each note has its own key, so a save writes one note and not all of them.
// NOTE_IDS keeps the order of the notes.
const getKey = (id) => 'note:' + id

let ids = []

const getEntries = (notes) => [
    ...notes.map((note) => [getKey(note.id), JSON.stringify(note)]),
    [STORAGE_KEYS.NOTE_IDS, JSON.stringify(ids)]
]

// oldNotes: notes still saved in the old format. They fill in any note without its own key,
// so nothing is lost if the move to the new format fails halfway.
export const loadNotes = async (storedIds, oldNotes) => {
    ids = storedIds || oldNotes.map(({ id }) => id)

    const notes = new Map(oldNotes.map((note) => [note.id, note]))
    const entries = await AsyncStorage.multiGet(ids.map(getKey))

    entries.forEach(([, value], index) => {
        if (value) notes.set(ids[index], JSON.parse(value))
    })

    const result = ids.map((id) => notes.get(id)).filter(Boolean)
    if (oldNotes.length > 0) await migrateNotes(result)

    return result
}

const migrateNotes = async (notes) => {
    try {
        await AsyncStorage.multiSet(getEntries(notes))
        await AsyncStorage.removeItem(STORAGE_KEYS.NOTES)
    } catch (error) {
        console.error('Error migrating notes:', error)
    }
}

export const storeNewNotes = async (notes) => {
    ids = [...notes.map(({ id }) => id), ...ids]
    await AsyncStorage.multiSet(getEntries(notes))
}

export const storeNote = async (note) => {
    if (!ids.includes(note.id)) return
    await AsyncStorage.setItem(getKey(note.id), JSON.stringify(note))
}

export const removeNote = async (id) => {
    ids = ids.filter((noteId) => noteId !== id)
    await AsyncStorage.multiSet(getEntries([]))
    await AsyncStorage.removeItem(getKey(id))
}
