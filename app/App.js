// app/App.js
import { useEffect } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { enableScreens } from "react-native-screens";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MonitoringScreen } from "./src/screens/MonitoringScreen.js";
import { ControlScreen } from "./src/screens/ControlScreen.js";
import { LoginScreen } from "./src/screens/LoginScreen.js"; // <-- Import LoginScreen
import { assertConfig } from "./src/services/config.js";
import { AuthProvider, useAuth } from "./src/context/AuthContext.js"; // <-- Import Auth

const Tab = createBottomTabNavigator();
enableScreens(true);

// Komponen Navigasi yang menggunakan AuthContext
function AppNavigator() { 
  const { user, loading, signOut } = useAuth(); // <-- Gunakan Hook Auth

  if (loading) {
    // Tampilkan loading jika proses autentikasi sedang berjalan
    return null; 
  }

  const screenOptions = ({ route }) => ({
    // ... (screenOptions yang sudah ada)
    headerShown: true,
    headerTitle: "IOTWatch",
    headerTitleAlign: "center",
    headerTintColor: "#1f2937",
    headerStyle: { backgroundColor: "#f8f9fb" },
    headerTitleStyle: { fontWeight: "600", fontSize: 18 },
    tabBarActiveTintColor: "#2563eb",
    tabBarInactiveTintColor: "#94a3b8",
    tabBarIcon: ({ color, size }) => {
      let iconName;
      if (route.name === "Monitoring") {
        iconName = "analytics";
      } else if (route.name === "Control") {
        iconName = "options";
      } else if (route.name === "Login/Logout") {
        iconName = user ? "log-out-outline" : "log-in-outline"; 
      }
      return <Ionicons name={iconName} size={size} color={color} />;
    },
  });

  return (
    <Tab.Navigator screenOptions={screenOptions}>
      <Tab.Screen name="Monitoring" component={MonitoringScreen} />

      {/* Rute Control hanya ditampilkan jika user sudah login */}
      {user && (
        <Tab.Screen name="Control" component={ControlScreen} />
      )}
      
      {/* Tab Login/Logout: Arahkan ke LoginScreen jika belum login, atau lakukan logout jika sudah */}
       <Tab.Screen 
          name="Login/Logout" 
          component={LoginScreen}
          listeners={({ navigation }) => ({
              tabPress: (e) => {
                  if (user) {
                      e.preventDefault(); // Mencegah navigasi
                      signOut(); // Panggil fungsi logout
                  }
                  // Jika belum login, biarkan navigasi ke LoginScreen
              },
          })}
          options={{
              title: user ? 'Logout' : 'Login' // Ubah judul tab dinamis
          }}
       />
    </Tab.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    assertConfig();
  }, []);

  const theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: "#f8f9fb",
    },
  };

  return (
    <SafeAreaProvider>
      <AuthProvider> {/* <-- Tambahkan AuthProvider di sini */}
        <NavigationContainer theme={theme}>
          <AppNavigator />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}