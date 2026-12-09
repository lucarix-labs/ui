module.exports = {
  preset: "@react-native/jest-preset",
  testMatch: ["<rootDir>/tests/**/*.test.tsx"],
  testTimeout: 20000,
  setupFilesAfterEnv: ["<rootDir>/tests/setup.cjs"],
  moduleNameMapper: {
    "^@lucarix/hooks/native$": "<rootDir>/../hooks/src/native.ts",
    "^\\./components/(.+)\\.js$": "<rootDir>/src/components/$1",
    "^\\./(primitives|typography|button|feedback|modal)\\.js$":
      "<rootDir>/src/components/$1",
    "^\\./(controls|dialog|layout)\\.js$": "<rootDir>/src/components/$1",
    "^\\.\\./providers/theme-provider\\.js$":
      "<rootDir>/src/providers/theme-provider.tsx",
    "^\\./providers/theme-provider\\.js$":
      "<rootDir>/src/providers/theme-provider.tsx",
  },
  modulePathIgnorePatterns: ["<rootDir>/lib/"],
};
