import { createContext, useState } from 'react'

export const UtilsContext = createContext()

export function UtilsProvider({ initialData, children }) {
    const [pinned, setPinned] = useState(initialData.pinned)
    const [sort, setSort] = useState(initialData.sort)
    const [filter, setFilter] = useState(new Set())

    return (
        <UtilsContext.Provider
            value={{
                pinned,
                setPinned,
                sort,
                setSort,
                filter,
                setFilter
            }}
        >
            {children}
        </UtilsContext.Provider>
    )
}
