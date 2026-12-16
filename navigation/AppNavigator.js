import { useState, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebaseConfig";

import LoginScreen from "../screens/LoginScreen";
import DashboardScreen from "../screens/DashboardScreen";

import SamplingScreen from "../screens/SamplingScreen";

import MapScreen from "../screens/MapScreen";

import SamplesScreen from "../screens/SamplesScreen";

import AnalysesScreen from "../screens/AnalysesScreen";

import AnalysisDetailScreen from "../screens/AnalysisDetailScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#398363" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />

            <Stack.Screen
              name="Sampling"
              component={SamplingScreen}
              options={{
                headerShown: true,
                title: "Prøvetagning",
              }}
            />
            <Stack.Screen
              name="Map"
              component={MapScreen}
              options={{
                headerShown: true,
                title: "Prøvetagningskort",
              }}
            />
            <Stack.Screen
              name="Samples"
              component={SamplesScreen}
              options={{
                headerShown: true,
                title: "Prøvemodtagelse",
              }}
            />
            <Stack.Screen
              name="Analyses"
              component={AnalysesScreen}
              options={{
                headerShown: true,
                title: "Analyseoversigt",
              }}
            />
            <Stack.Screen
              name="AnalysisDetail"
              component={AnalysisDetailScreen}
              options={{
                headerShown: true,
                title: "Prøvegrupper",
              }}
            />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
