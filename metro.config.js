const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// Run each module on first use instead of running all of them at startup
config.transformer.getTransformOptions = async () => ({
    transform: {
        experimentalImportSupport: true,
        inlineRequires: true
    }
})

module.exports = config
