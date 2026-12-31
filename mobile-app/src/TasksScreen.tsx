import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, Alert, RefreshControl } from "react-native";
import { api, Task } from "./api";

type Props = { token: string; onLogout: () => void };

export default function TasksScreen({ token, onLogout }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    setRefreshing(true);
    try {
      setTasks(await api.listTasks(token));
    } catch (e) {
      Alert.alert("Error", (e as Error).message);
    } finally {
      setRefreshing(false);
    }
  }

  async function add() {
    if (!title.trim()) return;
    const task = await api.addTask(token, title.trim());
    setTasks((prev) => [...prev, task]);
    setTitle("");
  }

  async function toggle(task: Task) {
    const updated = await api.toggleTask(token, task);
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function remove(id: number) {
    await api.deleteTask(token, id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={styles.box}>
      <View style={styles.header}>
        <Text style={styles.title}>My Tasks</Text>
        <Pressable onPress={onLogout}><Text style={styles.link}>Log out</Text></Pressable>
      </View>
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="New task" value={title} onChangeText={setTitle} onSubmitEditing={add} />
        <Pressable style={styles.add} onPress={add}><Text style={styles.addText}>Add</Text></Pressable>
      </View>
      <FlatList
        data={tasks}
        keyExtractor={(t) => String(t.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        ListEmptyComponent={<Text style={styles.empty}>No tasks yet</Text>}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Pressable style={{ flex: 1 }} onPress={() => toggle(item)}>
              <Text style={[styles.itemText, item.done && styles.done]}>
                {item.done ? "✅ " : "⬜ "}{item.title}
              </Text>
            </Pressable>
            <Pressable onPress={() => remove(item.id)}><Text style={styles.delete}>Delete</Text></Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, padding: 20, paddingTop: 60 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  title: { fontSize: 24, fontWeight: "700" },
  row: { flexDirection: "row", gap: 8, marginBottom: 16 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12 },
  add: { backgroundColor: "#2563eb", paddingHorizontal: 16, borderRadius: 8, justifyContent: "center" },
  addText: { color: "#fff", fontWeight: "600" },
  item: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderColor: "#eee" },
  itemText: { fontSize: 16 },
  done: { textDecorationLine: "line-through", color: "#999" },
  delete: { color: "#dc2626" },
  link: { color: "#2563eb" },
  empty: { textAlign: "center", color: "#999", marginTop: 24 },
});
