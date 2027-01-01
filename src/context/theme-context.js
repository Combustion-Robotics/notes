import { createContext, useState } from 'react'
import { useColorScheme } from 'react-native'
import { PaperProvider } from 'react-native-paper'
import { StatusBar } from 'expo-status-bar'
import { THEMES } from '@/constants'

export const ThemeContext = createContext()

export function ThemeProvider({ initialData, children }) {
    const [mode, setMode] = useState(initialData.mode)
    const colorScheme = useColorScheme()
    const name = mode !== 'system' ? mode : colorScheme

    return (
        <ThemeContext.Provider value={{ mode, setMode }}>
            <PaperProvider theme={THEMES[name] || THEMES.light}>
                {children}
            </PaperProvider>
            <StatusBar style={name === 'light' ? 'dark' : 'light'} />
        </ThemeContext.Provider>
    )
}
