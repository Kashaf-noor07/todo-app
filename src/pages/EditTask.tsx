import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
  Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Feather } from "@expo/vector-icons";


import { AppDispatch, RootState } from "../store/store";
import { updateTask } from "../store/slices/taskSlice";
import Input from "../components/Input/Input";
import Button from "../components/Button/Button";
import { colors } from "../constants/colors";
import { toLocalDate, formatDisplayDate } from '../utils/dateUtils';

import DateTimePickerModalComponent from "react-native-modal-datetime-picker";



const DateTimePickerModal = DateTimePickerModalComponent as any;

const TAGS = ["Work", "Personal", "Urgent", "Meeting", "Idea"];

const EditTask = ({ navigation, route }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const task = route?.params?.task ?? null;

  const [title, setTitle] = useState(task.title || "");
  const [notes, setNotes] = useState(task.notes || "");
  const [tag, setTag] = useState(task.tag || "");
 const [reminder, setReminder] = useState<Date | null>(
  toLocalDate(task.reminder)
);
  const [errors, setErrors] = useState<{ title?: string; notes?: string }>({});
  const { loading } = useSelector((state: RootState) => state.tasks);

  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  const validateForm = () => {
    const newErrors: { title?: string; notes?: string } = {};
    if (!title.trim()) newErrors.title = "Task title is required";
    if (!notes.trim()) newErrors.notes = "Notes are required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  if (!task) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>No task data found.</Text>
      </View>
    );
  }

  const handleUpdateTask = async () => {
    if (!validateForm()) return;
    
    try {
      await dispatch(
        updateTask({
          id: task.id,
          title: title.trim(),
          notes: notes.trim(),
          tag: tag || null,
          reminder: reminder?.toISOString() || null,
          status: task.status || "pending",
        }),
      ).unwrap();

      Alert.alert("Success", "Task updated successfully", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert("Error", error?.message || "Failed to update task");
    }
  };

const handleConfirm = (selectedDate: Date) => {

  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const day = selectedDate.getDate();
  const hours = selectedDate.getHours();
  const minutes = selectedDate.getMinutes();
  
  
  const localDate = new Date(year, month, day, hours, minutes, 0);
  
 
  
  setReminder(localDate);  
  setDatePickerVisibility(false);
};

const getPickerDate = () => {
  if (!reminder) return new Date();  
  

  
  return reminder;  
};




  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Task</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Input
          label="Task Title"
          placeholder="Input task title..."
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (errors.title) setErrors({ ...errors, title: undefined });
          }}
          error={errors.title}
        />

        <Input
          label="Notes"
          placeholder="Input task notes..."
          value={notes}
          onChangeText={(text) => {
            setNotes(text);
            if (errors.notes) setErrors({ ...errors, notes: undefined });
          }}
          error={errors.notes}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />


        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Tags</Text>
          <View style={styles.tagsContainer}>
            {TAGS.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tagButton, tag === t && styles.tagButtonActive]}
                onPress={() => setTag(tag === t ? "" : t)}
              >
                <Text
                  style={[
                    styles.tagButtonText,
                    tag === t && styles.tagButtonTextActive,
                  ]}
                >
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Remind Me</Text>
          <TouchableOpacity
            style={styles.reminderButton}
            onPress={() => setDatePickerVisibility(true)}
          >
            <Feather name="clock" size={20} color={colors.textLight} />
           <Text style={styles.reminderText}>
  {reminder ? formatDisplayDate(reminder) : "Date & Time"}
</Text>
            <Feather name="chevron-down" size={20} color={colors.textLight} />
          </TouchableOpacity>
          </View>

       <DateTimePickerModal
  isVisible={isDatePickerVisible}
  mode="datetime"
  onConfirm={handleConfirm}  
  onCancel={() => setDatePickerVisibility(false)}
  date={getPickerDate()}
  minimumDate={new Date()}
  display={Platform.OS === "ios" ? "spinner" : "default"}
  themeVariant="light"
/>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Update Task"
          loading={loading}
          onPress={handleUpdateTask}
          style={styles.updateButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tagButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tagButtonText: {
    fontSize: 14,
    color: colors.text,
  },
  tagButtonTextActive: {
    color: "#fff",
    fontWeight: "500",
  },
  reminderButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reminderText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
  },
  footer: {
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  updateButton: {
    borderRadius: 12,
  },
});

export default EditTask;
