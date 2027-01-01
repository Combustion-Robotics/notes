import { useState } from 'react'
import { View } from 'react-native'
import { TrashContainer } from '@/screens/home'
import { useNotes, useTrash } from '@/hooks'

export default function Trash() {
    const { trash, deleteItem } = useTrash()
    const { saveNote } = useNotes()
    const [selected, setSelected] = useState(null)

    const onRestore = (item) => {
        deleteItem(item)
        saveNote(item)
    }

    return (
        <View style={{ flex: 1 }}>
            <TrashContainer
                notes={Array.from(trash)}
                onDelete={deleteItem}
                onRestore={onRestore}
                selected={selected}
                setSelected={setSelected}
            />
        </View>
    )
}
