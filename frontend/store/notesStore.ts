import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'react-native-uuid';

export interface Note {
  id: string;
  title: string;
  content: string;
  category?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  isPinned: boolean;
}

interface NotesStore {
  notes: Note[];
  categories: string[];
  isLoading: boolean;
  
  // Actions
  loadNotes: () => Promise<void>;
  saveNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  searchNotes: (query: string) => Note[];
  getNotesByCategory: (category: string) => Note[];
  getNotesByTag: (tag: string) => Note[];
  addCategory: (category: string) => Promise<void>;
  removeCategory: (category: string) => Promise<void>;
  clearAllNotes: () => Promise<void>;
}

const NOTES_STORAGE_KEY = 'notes_app_notes';
const CATEGORIES_STORAGE_KEY = 'notes_app_categories';

export const useNotesStore = create<NotesStore>((set, get) => ({
  notes: [],
  categories: ['Personal', 'Work', 'Ideas', 'TODO'],
  isLoading: false,

  loadNotes: async () => {
    try {
      set({ isLoading: true });
      
      // Load notes
      const notesJson = await AsyncStorage.getItem(NOTES_STORAGE_KEY);
      const notes = notesJson ? JSON.parse(notesJson) : [];
      
      // Load categories
      const categoriesJson = await AsyncStorage.getItem(CATEGORIES_STORAGE_KEY);
      const categories = categoriesJson ? JSON.parse(categoriesJson) : ['Personal', 'Work', 'Ideas', 'TODO'];
      
      set({ notes, categories, isLoading: false });
    } catch (error) {
      console.error('Failed to load notes:', error);
      set({ isLoading: false });
    }
  },

  saveNote: async (noteData) => {
    try {
      const { notes } = get();
      const newNote: Note = {
        ...noteData,
        id: uuidv4() as string,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedNotes = [newNote, ...notes];
      await AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(updatedNotes));
      set({ notes: updatedNotes });
    } catch (error) {
      console.error('Failed to save note:', error);
    }
  },

  updateNote: async (id, updates) => {
    try {
      const { notes } = get();
      const updatedNotes = notes.map(note => 
        note.id === id 
          ? { ...note, ...updates, updatedAt: new Date().toISOString() }
          : note
      );
      
      await AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(updatedNotes));
      set({ notes: updatedNotes });
    } catch (error) {
      console.error('Failed to update note:', error);
    }
  },

  deleteNote: async (id) => {
    try {
      const { notes } = get();
      const updatedNotes = notes.filter(note => note.id !== id);
      await AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(updatedNotes));
      set({ notes: updatedNotes });
    } catch (error) {
      console.error('Failed to delete note:', error);
    }
  },

  searchNotes: (query) => {
    const { notes } = get();
    if (!query.trim()) return notes;
    
    const lowerQuery = query.toLowerCase();
    return notes.filter(note => 
      note.title.toLowerCase().includes(lowerQuery) ||
      note.content.toLowerCase().includes(lowerQuery) ||
      note.category?.toLowerCase().includes(lowerQuery) ||
      note.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  },

  getNotesByCategory: (category) => {
    const { notes } = get();
    return notes.filter(note => note.category === category);
  },

  getNotesByTag: (tag) => {
    const { notes } = get();
    return notes.filter(note => note.tags.includes(tag));
  },

  addCategory: async (category) => {
    try {
      const { categories } = get();
      if (!categories.includes(category)) {
        const updatedCategories = [...categories, category];
        await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(updatedCategories));
        set({ categories: updatedCategories });
      }
    } catch (error) {
      console.error('Failed to add category:', error);
    }
  },

  removeCategory: async (category) => {
    try {
      const { categories } = get();
      const updatedCategories = categories.filter(cat => cat !== category);
      await AsyncStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(updatedCategories));
      set({ categories: updatedCategories });
    } catch (error) {
      console.error('Failed to remove category:', error);
    }
  },

  clearAllNotes: async () => {
    try {
      await AsyncStorage.removeItem(NOTES_STORAGE_KEY);
      set({ notes: [] });
    } catch (error) {
      console.error('Failed to clear notes:', error);
    }
  },
}));