const path = require('node:path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const workspace = path.resolve(__dirname, '../..');

module.exports = mergeConfig(getDefaultConfig(__dirname), {
  watchFolders: [workspace],
  resolver: {
    resolveRequest(context, name, platform) {
      if (/^react(?:-native)?(?:\/|$)/.test(name)) {
        return context.resolveRequest(
          { ...context, originModulePath: path.join(__dirname, 'index.js') },
          name,
          platform,
        );
      }
      return context.resolveRequest(context, name, platform);
    },
  },
});
