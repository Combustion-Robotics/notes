import { StyleSheet } from 'react-native'
import { useTranslation } from 'react-i18next'
import { AnimatedList, SwipeableTrash } from '@/components'

export function TrashContainer({ notes, selected, setSelected, onDelete, onRestore }) {
    const { t } = useTranslation()

    return (
        <AnimatedList
            gap={8}
            paddingTop={24}
            data={notes}
            keyExtractor={({ id }) => id}
            emptyLabel={t('message.notes.empty')}
            style={styles.list}
            renderItem={({ item }) => (
                <SwipeableTrash
                    data={item}
                    isOpen={selected === item.id}
                    onOpen={setSelected}
                    onDelete={onDelete}
                    onRestore={onRestore}
                />
            )}
        />
    )
}

const styles = StyleSheet.create({
    list: {
        flex: 1,
        width: '100%'
    }
})
