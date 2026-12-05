import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NoteCard from '../components/NoteCard';
import { useNotes } from '../context/NotesContext';
import { useTheme } from '../theme';
import { authenticate } from '../utils/biometrics';

export default function HomeScreen({ navigation }) {
  const colors = useTheme();
  const styles = makeStyles(colors);
  const { notes, loaded } = useNotes();
  const [query, setQuery] = useState('');

  const visibleNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? notes.filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            (!n.locked && n.content.toLowerCase().includes(q))
        )
      : notes;
    return [...filtered].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  }, [notes, query]);

  const openNote = async (note) => {
    if (note.locked) {
      const ok = await authenticate('Unlock your private note');
      if (!ok) return;
    }
    navigation.navigate('Editor', { noteId: note.id });
  };
  const addNote = () => navigation.navigate('Editor');

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>My Notes</Text>
        <Text style={styles.count}>
          {notes.length} {notes.length === 1 ? 'note' : 'notes'}
        </Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Search notes..."
        placeholderTextColor={colors.textLight}
        value={query}
        onChangeText={setQuery}
      />

      {!loaded ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={visibleNotes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <NoteCard note={item} onPress={openNote} />}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Text style={styles.empty}>
              {query ? 'No notes match your search.' : 'No notes yet. Tap + to add one.'}
            </Text>
          }
        />
      )}

      <Pressable style={styles.fab} onPress={addNote}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 12,
    },
    header: { fontSize: 28, fontWeight: 'bold', color: colors.text },
    count: { fontSize: 14, color: colors.textLight },
    search: {
      backgroundColor: colors.input,
      color: colors.text,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      marginHorizontal: 16,
      marginBottom: 12,
      fontSize: 16,
    },
    list: { paddingHorizontal: 16, paddingBottom: 100 },
    empty: { textAlign: 'center', color: colors.textLight, marginTop: 60, fontSize: 16 },
    fab: {
      position: 'absolute',
      right: 20,
      bottom: 30,
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    fabText: { fontSize: 32, color: '#fff', lineHeight: 36 },
  });