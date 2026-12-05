const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withNativeWind } = require('nativewind/metro');

// @rn-primitives packages ship both a CommonJS and an ESM build. Without this,
// the dialog loads the CommonJS portal and <PortalHost /> the ESM one, so they
// get two separate stores and dialogs never appear. Always use one copy.
const portalPath = require.resolve('@rn-primitives/portal');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = mergeConfig(getDefaultConfig(__dirname), {
  resolver: {
    resolveRequest: (context, moduleName, platform) => {
      if (moduleName === '@rn-primitives/portal') {
        return { type: 'sourceFile', filePath: portalPath };
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
});

module.exports = withNativeWind(config, {
  input: './global.css',
  inlineRem: 16,
});
