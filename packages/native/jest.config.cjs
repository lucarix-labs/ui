module.exports = {
  preset: "@react-native/jest-preset",
  testMatch: ["<rootDir>/tests/**/*.test.tsx"],
  testTimeout: 20000,
  setupFilesAfterEnv: ["<rootDir>/tests/setup.cjs"],
  moduleNameMapper: {
    "^@lucarix/hooks$": "<rootDir>/../hooks/src/index.ts",
    "^\\./(field|option-list|advanced-fields)\\.js$":
      "<rootDir>/../hooks/src/$1",
    "^@lucarix/hooks/native$": "<rootDir>/../hooks/src/native.ts",
    "^\\./components/(.+)\\.js$": "<rootDir>/src/components/$1",
    "^\\./(primitives|typography|button|feedback|modal)\\.js$":
      "<rootDir>/src/components/$1",
    "^\\./(controls|dialog|layout|calendar)\\.js$":
      "<rootDir>/src/components/$1",
    "^\\.\\.?/providers/(theme-provider|modal-insets)\\.js$":
      "<rootDir>/src/providers/$1",
  },
  modulePathIgnorePatterns: ["<rootDir>/lib/"],
};
