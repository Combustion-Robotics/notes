import { createContext, useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { getBiometrics } from '@/utils'

export const AuthContext = createContext()

export function AuthProvider({ initialData, children }) {
    const [hasBiometrics, setHasBiometrics] = useState(initialData.hasBiometrics)
    const appState = useRef(AppState.currentState)

    useEffect(() => {
        const subscription = AppState.addEventListener('change', async (nextAppState) => {
            const isBack = appState.current.match(/inactive|background/) && nextAppState === 'active'
            appState.current = nextAppState

            if (isBack) setHasBiometrics(await getBiometrics())
        })

        return () => subscription.remove()
    }, [])

    return (
        <AuthContext.Provider value={{ hasBiometrics }}>
            {children}
        </AuthContext.Provider>
    )
}
