import { useEffect, useState } from 'react'
import { Slot } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useLanguage } from '@/hooks'
import { ThemeProvider } from '@/context'
import { loadAppData } from '@/utils'
import Providers from './providers'

SplashScreen.preventAutoHideAsync()
const appData = loadAppData()

export default function MainLayout() {
    const { initLanguage } = useLanguage()
    const [initialData, setInitialData] = useState(null)

    useEffect(() => {
        (async () => {
            const data = await appData
            await initLanguage(data.language)
            setInitialData(data)
        })()
    }, [])

    useEffect(() => {
        if (initialData) SplashScreen.hideAsync()
    }, [initialData])

    if (!initialData) return null

    return (
        <ThemeProvider initialData={initialData}>
            <Providers initialData={initialData}>
                <Slot />
            </Providers>
        </ThemeProvider>
    )
}
