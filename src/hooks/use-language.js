import '@/i18n/i18next'
import { useTranslation } from 'react-i18next'
import { getLocales } from 'expo-localization'
import { useStorage } from './use-storage'
import { LANGUAGES, STORAGE_KEYS } from '@/constants'

const SUPPORTED_LANGUAGES = LANGUAGES.map(({ code }) => code)

const getDeviceLanguage = () => {
    const { languageCode } = getLocales()[0]
    return SUPPORTED_LANGUAGES.includes(languageCode) ? languageCode : 'en'
}

export function useLanguage() {
    const { setItem } = useStorage()
    const { i18n } = useTranslation()

    const changeLanguage = async (lan) => {
        setItem(STORAGE_KEYS.LANGUAGE, lan)
        await i18n.changeLanguage(lan)
    }

    const initLanguage = async (userLanguage) => {
        if (userLanguage) {
            await i18n.changeLanguage(userLanguage)
        } else {
            await changeLanguage(getDeviceLanguage())
        }
    }

    return {
        currentLanguage: i18n.language,
        initLanguage,
        changeLanguage
    }
}
