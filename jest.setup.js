// Replace Reanimated before anything else loads it. The package's own mock fails under Jest
// in 4.7, and expo-router/testing-library would then swap in an empty object. Requiring the
// mock here caches it, so later jest.mock calls (expo-router's) do not replace it.
jest.mock("react-native-reanimated", () => require("./src/test-utils/reanimated-mock"));
require("react-native-reanimated");
