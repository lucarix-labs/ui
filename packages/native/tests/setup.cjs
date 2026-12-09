jest.mock("@react-native-community/slider", () => {
  const React = require("react");
  const { View } = require("react-native");
  return function SliderMock(props) {
    return React.createElement(View, { accessible: true, ...props });
  };
});
