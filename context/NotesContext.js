import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cancelReminder } from '../utils/notifications';
import { deleteImage } from '../utils/images';

const STORAGE_KEY = 'notes-app:notes';

const WELCOME_NOTE = {
  id: 'welcome',
  title: 'Welcome to My Notes',
  content: 'Tap + to add a note. Tap any note to edit or delete it. Your notes are saved on this device.',
  updatedAt: Date.now(),
};

const NotesContext = createContext(null);

export function NotesProvider({ children }) {
  const [notes, setNotes] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadNotes = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          setNotes(JSON.parse(saved));
        } else {
          setNotes([WELCOME_NOTE]);
        }
      } catch (error) {
        console.log('Failed to load notes', error);
      } finally {
        setLoaded(true);
      }
    };
    loadNotes();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes)).catch((error) =>
      console.log('Failed to save notes', error)
    );
  }, [notes, loaded]);

  const saveNote = (data) => {
    const title = (data.title || '').trim();
    const content = (data.content || '').trim();
    const images = data.images || [];
    if (!title && !content && images.length === 0) return;

    if (data.id) {
      setNotes((prev) => {
        const existing = prev.find((n) => n.id === data.id);
        const updated = { ...existing, ...data, title, content, images, updatedAt: Date.now() };
        return [updated, ...prev.filter((n) => n.id !== data.id)];
      });
    } else {
      const newNote = {
        ...data,
        id: Date.now().toString(),
        title,
        content,
        images,
        updatedAt: Date.now(),
      };
      setNotes((prev) => [newNote, ...prev]);
    }
  };

  const deleteNote = (id) => {
    const target = notes.find((n) => n.id === id);
    if (target) {
      if (target.notificationId) cancelReminder(target.notificationId);
      (target.images || []).forEach(deleteImage);
    }
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotesContext.Provider value={{ notes, loaded, saveNote, deleteNote }}>
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes() {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used inside NotesProvider');
  }
  return context;
}