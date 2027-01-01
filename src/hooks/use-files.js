import { Alert, ToastAndroid } from 'react-native'
import { randomUUID } from 'expo-crypto'
import { useTranslation } from 'react-i18next'
import { Directory, File } from 'expo-file-system'
import { useNotes } from './use-notes'
import { useLanguage } from './use-language'
import { getNoteFromString, getNotesAsJson, getNotesAsString } from '@/utils'
import { DEFAULT_NOTE_CATEGORIES } from '@/constants'

export function useFiles() {
    const { t } = useTranslation()
    const { notes, getNote, saveNotes } = useNotes()
    const { currentLanguage } = useLanguage()

    const exportFile = async (id) => {
        const note = getNote(id)
        const { fileName, fileContent } = getFileBackup(note)

        try {
            const directory = await Directory.pickDirectoryAsync()
            let file = new File(directory.uri, fileName)

            if (file.exists) {
                file.create({ overwrite: true })
            }

            file = directory.createFile(fileName, 'text/markdown')
            file.write(fileContent)

            ToastAndroid.show(t('message.notes.exported'), ToastAndroid.SHORT)
        } catch (error) {
            console.log(error)
        }
    }

    // Imports every exported note in the picked folder
    const importFiles = async () => {
        let directory
        try {
            directory = await Directory.pickDirectoryAsync()
        } catch (error) {
            return // closed without picking
        }

        // Notes already here are skipped, so importing a folder twice is safe
        const getKey = ({ title, note, list }) => JSON.stringify(
            [title, note, list?.items.map(({ value, status }) => [value, status]) ?? []]
        )
        const keys = new Set(notes.map(getKey))
        const imported = []
        let skipped = 0
        let failed = 0

        try {
            for (const file of directory.list()) {
                if (!(file instanceof File)) continue

                const note = getNoteFromString(await file.text().catch(() => ''), currentLanguage)

                if (!note) {
                    failed++
                } else if (keys.has(getKey(note))) {
                    skipped++
                } else {
                    keys.add(getKey(note))
                    imported.push({
                        ...note,
                        id: randomUUID(),
                        categories: DEFAULT_NOTE_CATEGORIES,
                        images: [],
                        password: '',
                        biometrics: false
                    })
                }
            }

            if (imported.length > 0) await saveNotes(imported)
            Alert.alert(
                t('button.import'),
                t('message.notes.imported', { imported: imported.length, skipped, failed })
            )
        } catch (error) {
            Alert.alert(t('button.import'), String(error))
        }
    }

    const getFileBackup = (note, type = 'md') => {
        const fileName = 'note-' + note.id.split('-')[0]

        switch (type) {
            case 'json':
                return {
                    fileName: fileName + '.json',
                    fileContent: JSON.stringify(getNotesAsJson(note))
                }
            case 'md':
                return {
                    fileName: fileName + '.md',
                    fileContent: getNotesAsString([note], currentLanguage)
                }
            default:
                return null
        }
    }

    return { exportFile, importFiles }
}
