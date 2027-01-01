import { useContext } from 'react'
import { UtilsContext } from '@/context'
import { useStorage } from './use-storage'
import { STORAGE_KEYS } from '@/constants'

export const useUtils = () => {
    const {
        pinned, setPinned,
        sort, setSort,
        filter, setFilter
    } = useContext(UtilsContext)

    const { setItem } = useStorage()

    const updatePinned = (pinned) => {
        setPinned(pinned)
        setItem(
            STORAGE_KEYS.PINNED,
            JSON.stringify(Array.from(pinned))
        )
    }

    const togglePin = (id) => {
        const newPinned = new Set(pinned)
        if (!newPinned.delete(id)) newPinned.add(id)

        updatePinned(newPinned)
    }

    const updateSort = (sort) => {
        setSort(sort)
        setItem(
            STORAGE_KEYS.SORT,
            JSON.stringify(sort)
        )
    }

    const onFilter = (id) => {
        if (id === 'all') {
            setFilter(new Set())
            return
        }

        const newFilter = new Set(filter)
        if (!newFilter.delete(id)) newFilter.add(id)

        setFilter(newFilter)
    }

    return {
        pinned,
        sort,
        filter,
        togglePin,
        updateSort,
        onFilter
    }
}
