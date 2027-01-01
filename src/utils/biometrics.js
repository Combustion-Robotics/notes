import * as LocalAuthentication from 'expo-local-authentication'

export const getBiometrics = async () => {
    try {
        const [hasHardware, isEnrolled] = await Promise.all([
            LocalAuthentication.hasHardwareAsync(),
            LocalAuthentication.isEnrolledAsync()
        ])

        return hasHardware && isEnrolled
    } catch (error) {
        console.error('Error checking biometrics:', error)
        return false
    }
}
