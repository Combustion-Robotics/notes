import AsyncStorage from '@react-native-async-storage/async-storage'
import { loadNotes } from './notes-storage'
import { getBiometrics } from './biometrics'
import { DEFAULT_CATEGORIES, DEFAULT_SORT, STORAGE_KEYS } from '@/constants'

const read = async (key, defaultValue, parse = JSON.parse) => {
    try {
        const value = await AsyncStorage.getItem(key)
        return value ? parse(value) : defaultValue
    } catch (error) {
        console.error(`Error loading ${key}:`, error)
        return defaultValue
    }
}

// Reads everything once at startup
export const loadAppData = async () => {
    const [
        noteIds, oldNotes, trash, categories, pinned, sort, mode, language, hasBiometrics
    ] = await Promise.all([
        read(STORAGE_KEYS.NOTE_IDS, null),
        read(STORAGE_KEYS.NOTES, []),
        read(STORAGE_KEYS.TRASH, []),
        read(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES),
        read(STORAGE_KEYS.PINNED, []),
        read(STORAGE_KEYS.SORT, DEFAULT_SORT),
        read(STORAGE_KEYS.THEME, 'system', String),
        read(STORAGE_KEYS.LANGUAGE, null, String),
        getBiometrics()
    ])

    return {
        notes: await loadNotes(noteIds, oldNotes),
        trash: new Set(Array.isArray(trash) ? trash : Object.values(trash)),
        categories,
        pinned: new Set(pinned),
        sort,
        mode,
        language,
        hasBiometrics
    }
}
