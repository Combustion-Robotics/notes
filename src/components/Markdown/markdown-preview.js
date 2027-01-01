import { Text } from 'react-native'
import { useTheme } from 'react-native-paper'
import { MarkdownInput } from './markdown-input'
import { FONTS } from '@/constants'

// Any character that can start markdown, a link, an email or an emoji
const MAYBE_MARKDOWN = /[*_~`#>[\]@]|\.\S|:\/\/|[\u00a9\u00ae\u203c\u2049\u20e3\u2100-\u3299\ud800-\udfff]/

// Plain notes don't need the markdown input, a text is much faster
export function MarkdownPreview({ value, size = 13 }) {
    const { colors } = useTheme()

    if (MAYBE_MARKDOWN.test(value)) {
        return <MarkdownInput readOnly value={value} size={size} />
    }

    return (
        <Text
            style={{
                fontSize: size,
                color: colors.onBackground,
                fontFamily: FONTS.azeretLight
            }}
        >
            {value}
        </Text>
    )
}
