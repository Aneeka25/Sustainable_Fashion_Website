import "react-native-gesture-handler";
import React from "react";
import { Button } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Provider as PaperProvider } from "react-native-paper";
import ProductListScreen from "./src/screens/ProductListScreen";
import ProductDetailsScreen from "./src/screens/ProductDetailsScreen";
import MoodboardScreen from "./src/screens/MoodboardScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <PaperProvider>
      <NavigationContainer theme={DefaultTheme}>
        <Stack.Navigator initialRouteName="ProductList">
          <Stack.Screen
            name="ProductList"
            component={ProductListScreen}
            options={({ navigation }) => ({
              title: "Discover Sustainable Fashion 🌿",
              headerRight: () => (
                <Button
                  title="Moodboard"
                  onPress={() => navigation.navigate("Moodboard")}
                />
              ),
            })}
          />
          <Stack.Screen
            name="ProductDetails"
            component={ProductDetailsScreen}
            options={{ title: "Details" }}
          />
          <Stack.Screen
            name="Moodboard"
            component={MoodboardScreen}
            options={{ title: "Moodboard" }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
