import { randomUUID } from 'expo-crypto'
import { DEFAULT_LIST } from '@/constants'
import { getFormattedDate } from './formatted-date'

export const getNotesAsJson = (notes) => {
    return notes.map((item) => ({
        title: item.title,
        note: item.note,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        biometrics: item.biometrics
    }))
}

export const getNotesAsString = (notes, lan) => {
    return notes.map((item) => {
        let list = ''

        if (item.list && Array.isArray(item.list.items)) {
            list = item.list.items
                .map((it, index) => {
                    switch (item.list.type) {
                        case 'numbered':
                            return `${index + 1}. ${it.value}`
                        case 'bulleted':
                            return `- ${it.value}`
                        case 'checklist':
                            return `[${it.status === 'checked' ? '✅' : '❎'}] ${it.value}`
                        default:
                            return it
                    }
                }).join('\n')
        }

        return (
            `[title]:\n${item.title}\n\n`
            + `[note]:\n${item.note}\n\n`
            + `[list]:\n${list}\n\n`
            + `[createdAt]: ${getFormattedDate(item.createdAt, lan)}\n`
            + `[updatedAt]: ${getFormattedDate(item.updatedAt, lan)}\n`
        )
    }).join('\n')
}

// Reads a file made by getNotesAsString. Returns null if it is not one.
export const getNoteFromString = (text, lan) => {
    const match = text.match(
        /^\[title\]:\n([\s\S]*?)\n\n\[note\]:\n([\s\S]*)\n\n\[list\]:\n([\s\S]*)\n\n\[createdAt\]: (.*)\n\[updatedAt\]: (.*)\n$/
    )
    if (!match) return null

    const [, title, note, list, createdAt, updatedAt] = match

    return {
        title,
        note,
        list: getListFromString(list),
        createdAt: getTimestamp(createdAt, lan),
        updatedAt: getTimestamp(updatedAt, lan)
    }
}

const LIST_ITEMS = {
    checklist: /^\[(✅|❎)\] (.*)$/,
    numbered: /^\d+(\.) (.*)$/,
    bulleted: /^(-) (.*)$/
}

const getListFromString = (text) => {
    if (!text) return DEFAULT_LIST

    const lines = text.split('\n')
    const type = Object.keys(LIST_ITEMS).find((key) => LIST_ITEMS[key].test(lines[0])) || 'bulleted'

    const items = lines.map((line) => {
        const [, mark, value] = line.match(LIST_ITEMS[type]) || [null, '', line]
        return { id: randomUUID(), value, status: mark === '✅' ? 'checked' : 'unchecked' }
    })

    return { type, items }
}

// Exported dates are text like "Feb 28, 2026, 3:04 PM", different in each language.
// So try every month, AM and PM, until the date gives the same text. If none does, use now.
const getTimestamp = (text, lan) => {
    const numbers = (text.match(/\d+/g) || []).map(Number)
    const [hour, minute] = numbers.slice(-2)
    const year = numbers.find((number) => number > 31)
    const days = numbers.slice(0, -2).filter((number) => number <= 31)

    for (const day of days) {
        for (let month = 0; month < 12; month++) {
            for (const h of [hour, (hour + 12) % 24]) {
                const time = new Date(year, month, day, h, minute).getTime()
                if (getFormattedDate(time, lan) === text) return time
            }
        }
    }

    return Date.now()
}

export const validateJson = (file) => {
    try {
        if (!Array.isArray(file)) {
            return 'isNotArray'
        }

        for (const note of file) {
            if (typeof note.title !== 'string') {
                return 'errorTitle'
            }

            if (typeof note.note !== 'string') {
                return 'errorNote'
            }

            if (typeof note.createdAt !== 'number') {
                return 'errorCreatedAt'
            }

            if (typeof note.biometrics !== 'boolean') {
                return 'errorBiometrics'
            }
        }

        return 'ok'
    } catch (error) {
        return 'error'
    }
}
