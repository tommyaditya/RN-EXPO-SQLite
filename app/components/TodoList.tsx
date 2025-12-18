import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import {
  cancelTaskNotifications,
  presentNotificationNow,
  requestNotificationPermissions,
  scheduleEndNotification,
  scheduleStartNotification,
} from "../_services/notificationService";
import { getSoundName } from '../_services/soundService';
import {
  Todo,
  addTodo,
  deleteTodo,
  getTodos,
  initDB,
  updateTodo,
} from "../_services/todoService";
import SoundSettingsModal from './SoundSettingsModal';

type FilterType = "all" | "done" | "undone";

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [alarmEnabled, setAlarmEnabled] = useState(false);
  const [alarmSound, setAlarmSound] = useState('default');
  const [alarmVolume, setAlarmVolume] = useState(1.0);
  const [showSoundSettings, setShowSoundSettings] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    (async () => {
      try {
        await initDB();
        await requestNotificationPermissions();
        await reload();
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  async function reload() {
    const data = await getTodos();
    setTodos(data);
  }

  async function handleAddOrUpdate() {
    if (!text.trim()) return;
    try {
      if (editingId) {
        // Cancel old notifications if alarm was enabled
        const existingTodo = todos.find((t) => t.id === editingId);
        if (existingTodo?.alarm_enabled) {
          await cancelTaskNotifications(
            existingTodo.start_notification_id,
            existingTodo.end_notification_id
          );
        }

        // Schedule new notifications if alarm is enabled
        let start_notification_id = null;
        let end_notification_id = null;

        if (alarmEnabled && (startTime || endTime)) {
          if (startTime) {
            start_notification_id = await scheduleStartNotification(
              editingId,
              text.trim(),
              startTime,
              alarmSound,
              alarmVolume
            );
          }
          if (endTime) {
            end_notification_id = await scheduleEndNotification(
              editingId,
              text.trim(),
              endTime,
              alarmSound,
              alarmVolume
            );
          }
        }

        await updateTodo(editingId, {
          text: text.trim(),
          start_time: startTime || null,
          end_time: endTime || null,
          alarm_enabled: alarmEnabled ? 1 : 0,
          start_notification_id,
          end_notification_id,
          alarm_sound: alarmSound,
          alarm_volume: alarmVolume,
        });
        setEditingId(null);
      } else {
        // Schedule notifications for new task
        let start_notification_id = null;
        let end_notification_id = null;

        if (alarmEnabled && (startTime || endTime)) {
          const tempId = Date.now();
          if (startTime) {
            start_notification_id = await scheduleStartNotification(
              tempId,
              text.trim(),
              startTime,
              alarmSound,
              alarmVolume
            );
          }
          if (endTime) {
            end_notification_id = await scheduleEndNotification(
              tempId,
              text.trim(),
              endTime,
              alarmSound,
              alarmVolume
            );
          }
        }

        await addTodo(
          text.trim(),
          startTime || undefined,
          endTime || undefined,
          alarmEnabled ? 1 : 0,
          start_notification_id || undefined,
          end_notification_id || undefined,
          alarmSound,
          alarmVolume
        );
      }
      setText("");
      setStartTime("");
      setEndTime("");
      setAlarmEnabled(false);
      setAlarmSound('default');
      setAlarmVolume(1.0);
      await reload();
    } catch (e) {
      console.error(e);
    }
  }

  async function handleToggle(item: Todo) {
    try {
      await updateTodo(item.id!, { done: item.done ? 0 : 1 });
      await reload();
    } catch (e) {
      console.error(e);
    }
  }

  function startEdit(item: Todo) {
    setEditingId(item.id ?? null);
    setText(item.text);
    setStartTime(item.start_time || "");
    setEndTime(item.end_time || "");
    setAlarmEnabled(item.alarm_enabled === 1);
    setAlarmSound(item.alarm_sound || 'default');
    setAlarmVolume(item.alarm_volume || 1.0);
  }

  function confirmDelete(item: Todo) {
    Alert.alert("Hapus Todo", "Yakin ingin menghapus?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            // Cancel notifications if alarm was enabled
            if (item.alarm_enabled) {
              await cancelTaskNotifications(
                item.start_notification_id,
                item.end_notification_id
              );
            }
            await deleteTodo(item.id!);
            await reload();
          } catch (e) {
            console.error(e);
          }
        },
      },
    ]);
  }

  const filteredTodos = todos.filter((item) => {
    if (filter === "done") return item.done === 1;
    if (filter === "undone") return item.done === 0;
    return true;
  });

  function formatDateTime(dateString?: string | null) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatTime(dateString?: string | null) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function renderItem({ item }: { item: Todo }) {
    return (
      <View style={styles.todoCard}>
        <TouchableOpacity 
          style={styles.checkboxContainer}
          onPress={() => handleToggle(item)}
        >
          <View style={[styles.checkbox, item.done && styles.checkboxChecked]}>
            {item.done === 1 && (
              <Ionicons name="checkmark" size={16} color="#fff" />
            )}
          </View>
        </TouchableOpacity>
        
        <View style={styles.todoContent}>
          <Text style={[styles.todoText, item.done ? styles.todoTextDone : null]}>
            {item.text}
          </Text>
          
          {/* Time Schedule */}
          {(item.start_time || item.end_time) && (
            <View style={styles.scheduleRow}>
              <Ionicons name="alarm-outline" size={12} color="#6366f1" />
              <Text style={styles.scheduleText}>
                {item.start_time || "--:--"} - {item.end_time || "--:--"}
              </Text>
            </View>
          )}
          
          {/* Alarm Indicator */}
          {item.alarm_enabled === 1 && (
            <View style={styles.alarmIndicator}>
              <Ionicons name="notifications" size={11} color="#6366f1" />
              <Text style={styles.alarmIndicatorText}>Alarm aktif</Text>
            </View>
          )}
          
          {/* Time info container */}
          <View style={styles.timeInfoContainer}>
            {/* Created time */}
            <View style={styles.timeRow}>
              <Ionicons name="time-outline" size={11} color="#6b7280" />
              <Text style={styles.createdText}>
                {formatDateTime(item.created_at)}
              </Text>
            </View>
            
            {/* Finished time */}
            {item.finished_at && (
              <View style={styles.timeRow}>
                <Ionicons name="checkmark-circle" size={11} color="#10b981" />
                <Text style={styles.finishedText}>
                  {formatDateTime(item.finished_at)}
                </Text>
              </View>
            )}
          </View>
        </View>
        
        <View style={styles.actionButtons}>
          <Pressable 
            style={styles.editButton}
            onPress={() => startEdit(item)}
          >
            <Ionicons name="create-outline" size={18} color="#3b82f6" />
          </Pressable>
          <Pressable 
            style={styles.deleteButton}
            onPress={() => confirmDelete(item)}
          >
            <Ionicons name="trash-outline" size={18} color="#ef4444" />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6366f1" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="checkbox-outline" size={28} color="#fff" />
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>My Tasks</Text>
            <Text style={styles.headerSubtitle}>{filteredTodos.length} tasks</Text>
          </View>
          
          {/* Test Notification Button */}
          <TouchableOpacity 
            style={styles.testNotificationButton}
            onPress={async () => {
              await presentNotificationNow(
                '🔔 Test Alarm',
                'Ini adalah test notification dengan sound!'
              );
            }}
          >
            <Ionicons name="notifications-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {/* Input Section */}
        <View style={styles.inputCard}>
          <View style={styles.inputWrapper}>
            <View style={styles.inputContainer}>
              <Ionicons name="add-circle-outline" size={22} color="#6366f1" style={styles.inputIcon} />
              <TextInput
                placeholder="Add a new task..."
                placeholderTextColor="#9ca3af"
                value={text}
                onChangeText={setText}
                style={styles.input}
              />
            </View>
            
            {/* Time inputs */}
            <View style={styles.timeInputRow}>
              <View style={styles.timeInputContainer}>
                <Ionicons name="time-outline" size={16} color="#6366f1" />
                <TextInput
                  placeholder="Start (22:00)"
                  placeholderTextColor="#9ca3af"
                  value={startTime}
                  onChangeText={setStartTime}
                  style={styles.timeInput}
                  maxLength={5}
                />
              </View>
              <Text style={styles.timeSeparator}>-</Text>
              <View style={styles.timeInputContainer}>
                <Ionicons name="alarm-outline" size={16} color="#6366f1" />
                <TextInput
                  placeholder="End (06:00)"
                  placeholderTextColor="#9ca3af"
                  value={endTime}
                  onChangeText={setEndTime}
                  style={styles.timeInput}
                  maxLength={5}
                />
              </View>
            </View>
            
            {/* Alarm Toggle */}
            <View style={styles.alarmToggleRow}>
              <View style={styles.alarmToggleContent}>
                <Ionicons 
                  name="notifications" 
                  size={20} 
                  color={alarmEnabled ? "#6366f1" : "#9ca3af"} 
                />
                <Text style={[styles.alarmToggleText, alarmEnabled && styles.alarmToggleTextActive]}>
                  Aktifkan Alarm
                </Text>
              </View>
              <Switch
                value={alarmEnabled}
                onValueChange={setAlarmEnabled}
                trackColor={{ false: "#e5e7eb", true: "#c7d2fe" }}
                thumbColor={alarmEnabled ? "#6366f1" : "#f3f4f6"}
              />
            </View>
            
            {/* Sound Settings Button */}
            {alarmEnabled && (
              <TouchableOpacity 
                style={styles.soundSettingsButton}
                onPress={() => setShowSoundSettings(true)}
                activeOpacity={0.7}
              >
                <View style={styles.soundSettingsContent}>
                  <Ionicons name="musical-notes" size={18} color="#6366f1" />
                  <View style={styles.soundSettingsTextContainer}>
                    <Text style={styles.soundSettingsLabel}>Suara Alarm</Text>
                    <Text style={styles.soundSettingsValue}>
                      {getSoundName(alarmSound)} • {Math.round(alarmVolume * 100)}%
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
              </TouchableOpacity>
            )}
          </View>
          
          <TouchableOpacity 
            style={styles.addButton}
            onPress={handleAddOrUpdate}
            activeOpacity={0.7}
          >
            <Ionicons name={editingId ? "checkmark" : "add"} size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Filter Section */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, filter === "all" && styles.filterChipActive]}
            onPress={() => setFilter("all")}
            activeOpacity={0.7}
          >
            <Ionicons 
              name="list-outline" 
              size={14} 
              color={filter === "all" ? "#fff" : "#6b7280"} 
            />
            <Text style={[styles.filterChipText, filter === "all" && styles.filterChipTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.filterChip, filter === "undone" && styles.filterChipActive]}
            onPress={() => setFilter("undone")}
            activeOpacity={0.7}
          >
            <Ionicons 
              name="time-outline" 
              size={14} 
              color={filter === "undone" ? "#fff" : "#6b7280"} 
            />
            <Text style={[styles.filterChipText, filter === "undone" && styles.filterChipTextActive]}>
              Pending
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.filterChip, filter === "done" && styles.filterChipActive]}
            onPress={() => setFilter("done")}
            activeOpacity={0.7}
          >
            <Ionicons 
              name="checkmark-circle-outline" 
              size={14} 
              color={filter === "done" ? "#fff" : "#6b7280"} 
            />
            <Text style={[styles.filterChipText, filter === "done" && styles.filterChipTextActive]}>
              Done
            </Text>
          </TouchableOpacity>
        </View>

        {/* Todo List */}
        <FlatList
          data={filteredTodos}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-done-circle-outline" size={60} color="#d1d5db" />
              <Text style={styles.emptyStateText}>No tasks yet</Text>
              <Text style={styles.emptyStateSubtext}>Add a task to get started!</Text>
            </View>
          )}
        />
      </View>
      
      {/* Sound Settings Modal */}
      <SoundSettingsModal
        visible={showSoundSettings}
        onClose={() => setShowSoundSettings(false)}
        currentSound={alarmSound}
        currentVolume={alarmVolume}
        onSave={(soundId, volume) => {
          setAlarmSound(soundId);
          setAlarmVolume(volume);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  header: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#e0e7ff",
    marginTop: 2,
  },
  testNotificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  inputCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 8,
    marginTop: -24,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  inputWrapper: {
    flex: 1,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
    color: "#1f2937",
  },
  timeInputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 8,
  },
  timeInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  timeInput: {
    flex: 1,
    fontSize: 13,
    color: "#1f2937",
    padding: 0,
  },
  timeSeparator: {
    fontSize: 16,
    color: "#6b7280",
    fontWeight: "600",
  },
  alarmToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
  },
  alarmToggleContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  alarmToggleText: {
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "500",
  },
  alarmToggleTextActive: {
    color: "#6366f1",
  },
  addButton: {
    backgroundColor: "#6366f1",
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  filterRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  filterChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#e5e7eb",
    gap: 5,
  },
  filterChipActive: {
    backgroundColor: "#6366f1",
    borderColor: "#6366f1",
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6b7280",
  },
  filterChipTextActive: {
    color: "#fff",
  },
  listContent: {
    paddingBottom: 16,
    flexGrow: 1,
  },
  todoCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  checkboxContainer: {
    marginRight: 12,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#d1d5db",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#10b981",
    borderColor: "#10b981",
  },
  todoContent: {
    flex: 1,
    marginRight: 10,
  },
  todoText: {
    fontSize: 15,
    color: "#1f2937",
    lineHeight: 20,
    marginBottom: 6,
  },
  todoTextDone: {
    textDecorationLine: "line-through",
    color: "#9ca3af",
  },
  scheduleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
    backgroundColor: "#eef2ff",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  scheduleText: {
    fontSize: 12,
    color: "#6366f1",
    fontWeight: "600",
  },
  alarmIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: "#eef2ff",
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  alarmIndicatorText: {
    fontSize: 10,
    color: "#6366f1",
    fontWeight: "600",
  },
  timeInfoContainer: {
    gap: 4,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  createdText: {
    fontSize: 10,
    color: "#6b7280",
  },
  finishedText: {
    fontSize: 10,
    color: "#10b981",
    fontWeight: "500",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 6,
  },
  editButton: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "#eff6ff",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "#fef2f2",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  emptyStateText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#9ca3af",
    marginTop: 14,
  },
  emptyStateSubtext: {
    fontSize: 13,
    color: "#d1d5db",
    marginTop: 4,
  },
  soundSettingsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f9fafb",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  soundSettingsContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  soundSettingsTextContainer: {
    flex: 1,
  },
  soundSettingsLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 2,
  },
  soundSettingsValue: {
    fontSize: 14,
    color: "#1f2937",
    fontWeight: "600",
  },
});