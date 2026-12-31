import { useState } from "react";
import { SafeAreaView, StatusBar } from "react-native";
import LoginScreen from "./src/LoginScreen";
import TasksScreen from "./src/TasksScreen";

export default function App() {
  const [token, setToken] = useState<string | null>(null);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <StatusBar barStyle="dark-content" />
      {token ? (
        <TasksScreen token={token} onLogout={() => setToken(null)} />
      ) : (
        <LoginScreen onLogin={setToken} />
      )}
    </SafeAreaView>
  );
}
