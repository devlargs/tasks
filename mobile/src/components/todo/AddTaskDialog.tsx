import { useEffect, useRef } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { mix, space, text, usePalette } from "../theme";

interface AddTaskDialogProps {
  // Kept mounted and shown or hidden here, never unmounted while showing (see
  // TodoApp)
  visible: boolean;
  // Says which day the task lands on, so a task isn't added to the wrong one
  dayLabel: string;
  // Prompt for the first task of an empty day
  firstOfDay: boolean;
  draft: string;
  onChangeDraft: (draft: string) => void;
  onAdd: () => void;
  onCancel: () => void;
}

// A backdrop tap sooner than this after opening is the second tap of the
// double tap that opened the dialog
const OPENING_TAP_MS = 350;

// The task composer, opened from the floating + button. The same surface as
// ConfirmDialog; the field takes the caret at once, so opening it and typing
// is one motion, and the panel rides up over the keyboard.
export default function AddTaskDialog({
  visible,
  dayLabel,
  firstOfDay,
  draft,
  onChangeDraft,
  onAdd,
  onCancel,
}: AddTaskDialogProps) {
  const palette = usePalette();
  const openedAt = useRef(0);
  useEffect(() => {
    if (visible) openedAt.current = Date.now();
  }, [visible]);
  const empty = draft.trim().length === 0;
  return (
    <Modal transparent visible={visible} animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (Date.now() - openedAt.current >= OPENING_TAP_MS) onCancel();
          }}
          accessibilityLabel="Cancel"
        />
        <Animated.View
          entering={FadeIn.duration(220)}
          accessibilityViewIsModal
          style={[styles.panel, { backgroundColor: palette.contextBg, borderColor: palette.border }]}
        >
          <Text style={[styles.title, { color: palette.textPrimary }]} accessibilityRole="header">
            New task
          </Text>
          <Text style={[styles.day, { color: palette.textSecondary }]}>{dayLabel}</Text>
          <TextInput
            value={draft}
            onChangeText={onChangeDraft}
            onSubmitEditing={() => {
              if (!empty) onAdd();
            }}
            autoFocus
            placeholder={firstOfDay ? "What needs doing today?" : "Add a task"}
            placeholderTextColor={palette.textMuted}
            accessibilityLabel="Task"
            returnKeyType="done"
            maxLength={500}
            style={[
              styles.input,
              {
                color: palette.textPrimary,
                backgroundColor: mix(palette.panel, 70, palette.surface),
                borderColor: mix(palette.accent, 55),
              },
            ]}
          />
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                { borderColor: palette.border },
                pressed && { backgroundColor: palette.contextHover },
              ]}
            >
              <Text style={[styles.buttonText, { color: palette.textPrimary }]}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={onAdd}
              disabled={empty}
              accessibilityRole="button"
              accessibilityState={{ disabled: empty }}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: palette.accent, borderColor: palette.accent },
                empty && { opacity: 0.35 },
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={[styles.buttonText, { color: palette.surface }]}>Add task</Text>
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: space.md,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  panel: {
    width: "100%",
    maxWidth: 448,
    padding: space.md,
    borderWidth: 1,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.45,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  title: {
    fontSize: text.md,
    fontWeight: "600",
  },
  day: {
    marginTop: space["3xs"],
    fontSize: text.xs,
  },
  input: {
    marginTop: space.sm,
    paddingVertical: space.xs,
    paddingHorizontal: space.sm,
    // 16 keeps the phone's text at a size it doesn't want to zoom
    fontSize: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: space.xs,
    marginTop: space.md,
  },
  button: {
    paddingVertical: space.xs,
    paddingHorizontal: space.sm,
    borderWidth: 1,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: text.sm,
    fontWeight: "600",
  },
});
