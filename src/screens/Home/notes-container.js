import { StyleSheet, View } from 'react-native'
import { useTranslation } from 'react-i18next'
import { AnimatedList, DotSeparator, SwipeableNote, Typography } from '@/components'
import { useNotes, useUtils } from '@/hooks'
import { getSortedNotes } from '@/utils'

const PINNED_TITLE = { id: 'pinned-title' }
const DOT = { id: 'dot' }

export function NotesContainer({ selected, setSelected, filter, onUnlock, onDelete, pinned, onPin }) {
    const { t } = useTranslation()
    const { notes } = useNotes()
    const { sort } = useUtils()

    const filteredNotes = notes.filter((note) => {
        if (filter.size === 0) return true
        return note.categories.some((category) => filter.has(category))
    })

    const pinnedNotes = filteredNotes.filter((note) => pinned.has(note.id))

    const remainingNotes = filteredNotes
        .filter((note) => !pinned.has(note.id))
        .sort((a, b) => getSortedNotes(a, b, sort))

    const items = [
        ...(pinnedNotes.length > 0 ? [PINNED_TITLE, ...pinnedNotes] : []),
        ...(pinnedNotes.length > 0 && remainingNotes.length > 0 ? [DOT] : []),
        ...remainingNotes
    ]

    const renderItem = ({ item }) => {
        if (item === PINNED_TITLE) {
            return (
                <View style={styles.title}>
                    <Typography
                        bold
                        uppercase
                        opacity={0.6}
                        variant='caption'
                    >
                        {t('pinned')}
                    </Typography>
                </View>
            )
        }

        if (item === DOT) {
            return (
                <View style={styles.dot}>
                    <DotSeparator />
                </View>
            )
        }

        return (
            <SwipeableNote
                data={item}
                onUnlock={onUnlock}
                isOpen={selected === item.id}
                onOpen={setSelected}
                onDelete={onDelete}
                onPin={onPin}
            />
        )
    }

    return (
        <AnimatedList
            gap={8}
            paddingTop={24}
            data={items}
            renderItem={renderItem}
            keyExtractor={({ id }) => id}
            emptyLabel={t('message.notes.empty')}
            style={styles.list}
        />
    )
}

const styles = StyleSheet.create({
    list: {
        flex: 1,
        width: '100%'
    },
    title: {
        paddingBottom: 8,
        paddingHorizontal: 16
    },
    dot: {
        alignItems: 'center',
        paddingVertical: 16
    }
})
