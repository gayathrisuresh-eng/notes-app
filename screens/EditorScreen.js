import { useRef, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotes } from '../context/NotesContext';
import { NOTE_COLORS, useTheme } from '../theme';
import {
  cancelReminder,
  ensureNotificationPermission,
  scheduleReminder,
} from '../utils/notifications';
import { deleteImage, pickImages, resolveImageUri, takePhoto } from '../utils/images';
import useVoiceInput from '../hooks/useVoiceInput';

const isNative = Platform.OS !== 'web';

const joinText = (a, b) => (a && b ? `${a} ${b}` : a || b || '');

const inOneHour = () => Date.now() + 60 * 60 * 1000;
const thisEvening = () => {
  const d = new Date();
  d.setHours(20, 0, 0, 0);
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
  return d.getTime();
};
const tomorrowMorning = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d.getTime();
};

function Chip({ label, onPress, active, styles }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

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
  const [locked, setLocked] = useState(note ? !!note.locked : false);
  const [images, setImages] = useState(note && note.images ? note.images : []);
  const [reminderAt, setReminderAt] = useState(note && note.reminderAt ? note.reminderAt : null);
  const [showReminderOptions, setShowReminderOptions] = useState(false);
  const [voiceLang, setVoiceLang] = useState('en-IN');

  const addedImages = useRef([]); // photos added in this session (deleted if you press Back)
  const baseText = useRef('');
  const finalText = useRef('');

  // ---------- Voice ----------
  const voice = useVoiceInput({
    onResult: ({ transcript, isFinal }) => {
      if (isFinal) {
        finalText.current = joinText(finalText.current, transcript);
        setContent(joinText(baseText.current, finalText.current));
      } else {
        setContent(joinText(baseText.current, joinText(finalText.current, transcript)));
      }
    },
  });

  const toggleVoice = () => {
    if (voice.listening) {
      voice.stop();
      return;
    }
    baseText.current = content.trim();
    finalText.current = '';
    voice.start(voiceLang);
  };

  const toggleVoiceLang = () => {
    if (voice.listening) return;
    setVoiceLang(voiceLang === 'en-IN' ? 'ta-IN' : 'en-IN');
  };

  // ---------- Photos ----------
  const addPhotos = (picked) => {
    if (!picked.length) return;
    addedImages.current.push(...picked);
    setImages((prev) => [...prev, ...picked]);
  };
  const addFromLibrary = async () => addPhotos(await pickImages());
  const addFromCamera = async () => addPhotos(await takePhoto());
  const removeImage = (img) => setImages((prev) => prev.filter((i) => i !== img));

  // ---------- Reminder ----------
  const chooseReminder = async (timestamp) => {
    if (timestamp <= Date.now()) {
      Alert.alert('Pick a future time', 'Reminders must be set for a time that has not passed yet.');
      return;
    }
    const allowed = await ensureNotificationPermission();
    if (!allowed) {
      Alert.alert(
        'Notifications are off',
        'Allow notifications for My Notes in your phone settings to get reminders.'
      );
      return;
    }
    setReminderAt(timestamp);
    setShowReminderOptions(false);
  };

  const pickCustomReminder = () => {
    if (Platform.OS !== 'android') return;
    const { DateTimePickerAndroid } = require('@react-native-community/datetimepicker');
    const now = new Date();
    DateTimePickerAndroid.open({
      value: now,
      mode: 'date',
      minimumDate: now,
      onChange: (event, date) => {
        if (event.type !== 'set' || !date) return;
        DateTimePickerAndroid.open({
          value: date,
          mode: 'time',
          onChange: (event2, time) => {
            if (event2.type !== 'set' || !time) return;
            const finalDate = new Date(date);
            finalDate.setHours(time.getHours(), time.getMinutes(), 0, 0);
            chooseReminder(finalDate.getTime());
          },
        });
      },
    });
  };

  // ---------- Save / Back / Delete ----------
  const handleSave = async () => {
    if (voice.listening) voice.stop();

    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    let notificationId = null;
    try {
      if (note && note.notificationId) await cancelReminder(note.notificationId);
      if (reminderAt && reminderAt > Date.now()) {
        notificationId = await scheduleReminder({
          title: locked ? '🔒 Private note' : cleanTitle || 'Note reminder',
          body: locked
            ? 'Open My Notes to view it'
            : cleanContent.slice(0, 100) || 'You set a reminder for this note',
          date: reminderAt,
        });
      }
    } catch (e) {
      console.log('Reminder error', e);
      Alert.alert('Reminder not set', 'The note was saved, but the reminder could not be scheduled.');
    }

    saveNote({
      id: note ? note.id : undefined,
      title,
      content,
      color,
      pinned,
      locked,
      images,
      reminderAt,
      notificationId,
    });

    // delete photo files that were removed from this note
    const before = note && note.images ? note.images : [];
    [...before, ...addedImages.current]
      .filter((img) => !images.includes(img))
      .forEach(deleteImage);

    navigation.goBack();
  };

  const handleBack = () => {
    if (voice.listening) voice.stop();
    addedImages.current.forEach(deleteImage); // photos that were never saved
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
          <Pressable onPress={handleBack}>
            <Text style={styles.back}>← Back</Text>
          </Pressable>
          <Pressable style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveText}>Save</Text>
          </Pressable>
        </View>

        <TextInput
          style={styles.titleInput}
          placeholder="Title"
          placeholderTextColor={colors.textLight}
          value={title}
          onChangeText={setTitle}
        />

        {/* Toolbar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.toolbar}
          contentContainerStyle={styles.toolbarContent}
        >
          <Chip
            styles={styles}
            label={voice.listening ? '⏹ Stop' : '🎤 Voice'}
            active={voice.listening}
            onPress={toggleVoice}
          />
          <Chip
            styles={styles}
            label={voiceLang === 'en-IN' ? 'EN' : 'தமிழ்'}
            onPress={toggleVoiceLang}
          />
          <Chip styles={styles} label="🖼 Photo" onPress={addFromLibrary} />
          {isNative && <Chip styles={styles} label="📷 Camera" onPress={addFromCamera} />}
          {isNative && (
            <Chip
              styles={styles}
              label="⏰ Reminder"
              active={!!reminderAt}
              onPress={() => setShowReminderOptions(!showReminderOptions)}
            />
          )}
          <Chip
            styles={styles}
            label="🔒 Private"
            active={locked}
            onPress={() => setLocked(!locked)}
          />
          <Chip
            styles={styles}
            label={pinned ? '📌 Pinned' : '📌 Pin'}
            active={pinned}
            onPress={() => setPinned(!pinned)}
          />
        </ScrollView>

        {voice.listening && <Text style={styles.listening}>🎙 Listening... speak now</Text>}

        {showReminderOptions && (
          <View style={styles.optionsRow}>
            <Chip styles={styles} label="In 1 hour" onPress={() => chooseReminder(inOneHour())} />
            <Chip styles={styles} label="This evening" onPress={() => chooseReminder(thisEvening())} />
            <Chip
              styles={styles}
              label="Tomorrow 9 AM"
              onPress={() => chooseReminder(tomorrowMorning())}
            />
            {Platform.OS === 'android' && (
              <Chip styles={styles} label="Pick date & time" onPress={pickCustomReminder} />
            )}
          </View>
        )}

        {reminderAt ? (
          <Pressable style={styles.reminderTag} onPress={() => setReminderAt(null)}>
            <Text style={styles.reminderText}>
              ⏰ {new Date(reminderAt).toLocaleString()}
              {reminderAt <= Date.now() ? ' (passed)' : ''}   ✕ remove
            </Text>
          </Pressable>
        ) : null}

        {/* Photos */}
        {images.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.imageRow}
          >
            {images.map((img) => (
              <View key={img} style={styles.imageWrap}>
                <Image source={{ uri: resolveImageUri(img) }} style={styles.image} />
                <Pressable style={styles.imageRemove} onPress={() => removeImage(img)}>
                  <Text style={styles.imageRemoveText}>✕</Text>
                </Pressable>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Color labels */}
        <View style={styles.colorRow}>
          {NOTE_COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorSelected]}
            />
          ))}
        </View>

        <TextInput
          style={styles.contentInput}
          placeholder="Write your note here, or tap 🎤 Voice..."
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
      marginBottom: 12,
    },
    back: { fontSize: 16, color: colors.text },
    saveButton: {
      backgroundColor: colors.primary,
      paddingVertical: 8,
      paddingHorizontal: 20,
      borderRadius: 20,
    },
    saveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    titleInput: { fontSize: 24, fontWeight: 'bold', color: colors.text, paddingVertical: 8 },
    toolbar: { flexGrow: 0, marginVertical: 6 },
    toolbarContent: { alignItems: 'center' },
    chip: {
      paddingVertical: 7,
      paddingHorizontal: 12,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      marginRight: 8,
      marginBottom: 6,
    },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { fontSize: 14, color: colors.text },
    chipTextActive: { color: '#fff', fontWeight: 'bold' },
    listening: { color: colors.danger, marginVertical: 4, fontWeight: 'bold' },
    optionsRow: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 4 },
    reminderTag: {
      alignSelf: 'flex-start',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 6,
      paddingHorizontal: 12,
      marginVertical: 6,
    },
    reminderText: { color: colors.text, fontSize: 13 },
    imageRow: { flexGrow: 0, marginVertical: 8 },
    imageWrap: { marginRight: 10 },
    image: { width: 90, height: 90, borderRadius: 10 },
    imageRemove: {
      position: 'absolute',
      top: 4,
      right: 4,
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: 'rgba(0,0,0,0.6)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    imageRemoveText: { color: '#fff', fontSize: 12 },
    colorRow: { flexDirection: 'row', marginVertical: 8 },
    colorDot: { width: 28, height: 28, borderRadius: 14, marginRight: 12 },
    colorSelected: { borderWidth: 3, borderColor: colors.text },
    contentInput: {
      flex: 1,
      minHeight: 120,
      fontSize: 16,
      color: colors.text,
      paddingVertical: 8,
    },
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