const {
  withInfoPlist,
  createRunOncePlugin,
} = require('expo/config-plugins')

/**
 * expo-dev-client injects Local Network / Bonjour keys for Metro discovery.
 * Those keys must not ship in App Store / preview store-like builds — they
 * make App Review think the app needs local-network access.
 *
 * Keep them only for the EAS "development" profile (true Dev Client builds).
 */
function withStripDevClientNetwork(config) {
  const profile = process.env.EAS_BUILD_PROFILE ?? ''
  const keepDevNetwork = profile === 'development'
  if (keepDevNetwork) return config

  return withInfoPlist(config, (cfg) => {
    const plist = cfg.modResults

    delete plist.NSLocalNetworkUsageDescription
    delete plist.NSBonjourServices

    if (plist.NSAppTransportSecurity) {
      plist.NSAppTransportSecurity.NSAllowsLocalNetworking = false
    }

    // Dev-client deep link scheme is unused in store builds.
    if (Array.isArray(plist.CFBundleURLTypes)) {
      plist.CFBundleURLTypes = plist.CFBundleURLTypes.filter((entry) => {
        const schemes = entry?.CFBundleURLSchemes
        if (!Array.isArray(schemes)) return true
        return !schemes.some(
          (s) => typeof s === 'string' && s.startsWith('exp+'),
        )
      })
    }

    return cfg
  })
}

module.exports = createRunOncePlugin(
  withStripDevClientNetwork,
  'with-strip-dev-client-network',
  '1.0.0',
)
