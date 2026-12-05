import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { resolveImageUri } from '../utils/images';

export default function NoteCard({ note, onPress }) {
  const colors = useTheme();
  const styles = makeStyles(colors);

  const date = new Date(note.updatedAt).toLocaleDateString();
  const images = note.images || [];
  const showImage = !note.locked && images.length > 0;
  const reminderActive = note.reminderAt && note.reminderAt > Date.now();

  let footer = date;
  if (reminderActive) footer += `  ⏰ ${new Date(note.reminderAt).toLocaleString()}`;
  if (showImage) footer += `  🖼 ${images.length}`;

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
        <View style={styles.textWrap}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {note.title || 'Untitled'}
            </Text>
            {note.pinned ? <Text> 📌</Text> : null}
            {note.locked ? <Text> 🔒</Text> : null}
          </View>

          {note.locked ? (
            <Text style={styles.content}>Private note · tap to unlock</Text>
          ) : (
            <Text style={styles.content} numberOfLines={3}>
              {note.content}
            </Text>
          )}

          <Text style={styles.date}>{footer}</Text>
        </View>

        {showImage ? (
          <Image source={{ uri: resolveImageUri(images[0]) }} style={styles.thumb} />
        ) : null}
      </View>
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
    row: { flexDirection: 'row', alignItems: 'center' },
    textWrap: { flex: 1 },
    titleRow: { flexDirection: 'row', alignItems: 'center' },
    title: { flexShrink: 1, fontSize: 18, fontWeight: 'bold', color: colors.text },
    content: { fontSize: 14, color: colors.textLight, marginTop: 6 },
    date: { fontSize: 12, color: colors.textLight, marginTop: 10 },
    thumb: { width: 64, height: 64, borderRadius: 8, marginLeft: 12 },
  });