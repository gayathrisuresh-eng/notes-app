import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotes } from '../context/NotesContext';
import { NOTE_COLORS, useTheme } from '../theme';

export default function EditorScreen({ navigation, route }) {
  const colors = useTheme();
  const styles = makeStyles(colors);
  const { notes, saveNote, deleteNote } = useNotes();

  const noteId = route.params?.noteId;
  const note = noteId ? notes.find((n) => n.id === noteId) : null;

  const [title, setTitle] = useState(note ? note.title : '');
  const [content, setContent] = useState(note ? note.content : '');
  const [color, setColor] = useState(note && note.color ? note.color : NOTE_COLORS[0]);
  const [pinned, setPinned] = useState(note ? !!note.pinned : false);

  const handleSave = () => {
    saveNote({
      id: note ? note.id : undefined,
      title,
      content,
      color,
      pinned,
    });
    navigation.goBack();
  };

  const handleDelete = () => {
    deleteNote(note.id);
    navigation.goBack();
  };

  const confirmDelete = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Delete this note?')) handleDelete();
    } else {
      Alert.alert('Delete note', 'This cannot be undone.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: handleDelete },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.back}>← Back</Text>
          </Pressable>

          <View style={styles.rightGroup}>
            <Pressable onPress={() => setPinned(!pinned)} style={styles.pinButton}>
              <Text style={styles.pinText}>📌 {pinned ? 'Pinned' : 'Pin'}</Text>
            </Pressable>
            <Pressable style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
          </View>
        </View>

        <TextInput
          style={styles.titleInput}
          placeholder="Title"
          placeholderTextColor={colors.textLight}
          value={title}
          onChangeText={setTitle}
        />

        <View style={styles.colorRow}>
          {NOTE_COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[
                styles.colorDot,
                { backgroundColor: c },
                color === c && styles.colorSelected,
              ]}
            />
          ))}
        </View>

        <TextInput
          style={styles.contentInput}
          placeholder="Write your note here..."
          placeholderTextColor={colors.textLight}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
        />

        {note && (
          <Pressable style={styles.deleteButton} onPress={confirmDelete}>
            <Text style={styles.deleteText}>Delete note</Text>
          </Pressable>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    container: { flex: 1, padding: 16 },
    topBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    back: { fontSize: 16, color: colors.text },
    rightGroup: { flexDirection: 'row', alignItems: 'center' },
    pinButton: { marginRight: 14 },
    pinText: { fontSize: 15, color: colors.text },
    saveButton: {
      backgroundColor: colors.primary,
      paddingVertical: 8,
      paddingHorizontal: 20,
      borderRadius: 20,
    },
    saveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    titleInput: { fontSize: 24, fontWeight: 'bold', color: colors.text, paddingVertical: 8 },
    colorRow: { flexDirection: 'row', marginVertical: 10 },
    colorDot: { width: 30, height: 30, borderRadius: 15, marginRight: 12 },
    colorSelected: { borderWidth: 3, borderColor: colors.text },
    contentInput: { flex: 1, fontSize: 16, color: colors.text, paddingVertical: 8 },
    deleteButton: {
      alignItems: 'center',
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.danger,
      marginTop: 8,
    },
    deleteText: { color: colors.danger, fontWeight: 'bold', fontSize: 16 },
  });