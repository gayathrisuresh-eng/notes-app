import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export default function NoteCard({ note, onPress }) {
  const colors = useTheme();
  const styles = makeStyles(colors);
  const date = new Date(note.updatedAt).toLocaleDateString();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: note.color || colors.primary },
        pressed && styles.pressed,
      ]}
      onPress={() => onPress(note)}
    >
      <View style={styles.row}>
        <Text style={styles.title} numberOfLines={1}>
          {note.title || 'Untitled'}
        </Text>
        {note.pinned ? <Text>📌</Text> : null}
      </View>
      <Text style={styles.content} numberOfLines={3}>
        {note.content}
      </Text>
      <Text style={styles.date}>{date}</Text>
    </Pressable>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 6,
      padding: 16,
      marginBottom: 12,
    },
    pressed: { opacity: 0.7 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    title: { flex: 1, fontSize: 18, fontWeight: 'bold', color: colors.text },
    content: { fontSize: 14, color: colors.textLight, marginTop: 6 },
    date: { fontSize: 12, color: colors.textLight, marginTop: 10 },
  });