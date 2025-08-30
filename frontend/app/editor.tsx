import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useNotesStore, Note } from '../store/notesStore';
import { useThemeStore } from '../store/themeStore';
import RichTextEditor from '../components/RichTextEditor';

export default function EditorScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { notes, saveNote, updateNote } = useNotesStore();
  const { theme, isDarkMode } = useThemeStore();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);

  const contentRef = useRef<TextInput>(null);

  useEffect(() => {
    if (id && typeof id === 'string') {
      const note = notes.find(n => n.id === id);
      if (note) {
        setCurrentNote(note);
        setTitle(note.title);
        setContent(note.content);
        setCategory(note.category || '');
        setTags(note.tags.join(', '));
        setIsEditing(true);
      }
    }
  }, [id, notes]);

  const handleSave = async () => {
    console.log('Save button pressed');
    console.log('Title:', title);
    console.log('Content:', content);
    
    if (!title.trim() && !content.trim()) {
      Alert.alert('Empty Note', 'Please add some content before saving.');
      return;
    }

    const tagsArray = tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    const noteData = {
      title: title || 'Untitled',
      content,
      category: category || undefined,
      tags: tagsArray,
      isPinned: false,
    };

    console.log('Saving note data:', noteData);

    try {
      if (isEditing && currentNote) {
        console.log('Updating existing note:', currentNote.id);
        await updateNote(currentNote.id, noteData);
      } else {
        console.log('Creating new note');
        await saveNote(noteData);
      }
      
      Alert.alert('Success', 'Note saved successfully!');
      router.back();
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to save note. Please try again.');
    }
  };

  const handleDiscard = () => {
    if (title.trim() || content.trim()) {
      Alert.alert(
        'Discard Changes',
        'Are you sure you want to discard your changes?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={handleDiscard} style={styles.headerButton}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {isEditing ? 'Edit Note' : 'New Note'}
          </Text>
          
          <TouchableOpacity onPress={handleSave} style={styles.headerButton}>
            <Ionicons name="checkmark" size={24} color={theme.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.titleContainer}>
            <TextInput
              style={[styles.titleInput, { color: theme.text }]}
              placeholder="Note title..."
              placeholderTextColor={theme.textSecondary}
              value={title}
              onChangeText={setTitle}
              multiline
              textAlignVertical="top"
            />
          </View>

          <View style={styles.metadataContainer}>
            <View style={styles.metadataRow}>
              <Ionicons name="folder-outline" size={16} color={theme.textSecondary} />
              <TextInput
                style={[styles.metadataInput, { color: theme.text }]}
                placeholder="Category"
                placeholderTextColor={theme.textSecondary}
                value={category}
                onChangeText={setCategory}
              />
            </View>
            
            <View style={styles.metadataRow}>
              <Ionicons name="pricetag-outline" size={16} color={theme.textSecondary} />
              <TextInput
                style={[styles.metadataInput, { color: theme.text }]}
                placeholder="Tags (comma separated)"
                placeholderTextColor={theme.textSecondary}
                value={tags}
                onChangeText={setTags}
              />
            </View>
          </View>

          <View style={styles.contentContainer}>
            <TextInput
              ref={contentRef}
              style={[styles.contentInput, { color: theme.text }]}
              placeholder="Start writing your note..."
              placeholderTextColor={theme.textSecondary}
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
              autoFocus={!isEditing}
            />
          </View>
        </ScrollView>

        <View style={[styles.toolbar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toolbarContent}>
            <TouchableOpacity style={styles.toolButton}>
              <Ionicons name="text-outline" size={20} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolButton}>
              <Text style={[styles.toolButtonText, { color: theme.text }]}>B</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolButton}>
              <Text style={[styles.toolButtonTextItalic, { color: theme.text }]}>I</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolButton}>
              <Text style={[styles.toolButtonTextUnder, { color: theme.text }]}>U</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolButton}>
              <Ionicons name="list-outline" size={20} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolButton}>
              <Ionicons name="image-outline" size={20} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolButton}>
              <Ionicons name="link-outline" size={20} color={theme.text} />
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerButton: {
    padding: 8,
    minWidth: 44,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  titleContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '600',
    minHeight: 44,
    textAlignVertical: 'top',
  },
  metadataContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metadataInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  contentInput: {
    fontSize: 16,
    lineHeight: 24,
    minHeight: 300,
    textAlignVertical: 'top',
  },
  toolbar: {
    borderTopWidth: 1,
    paddingVertical: 12,
  },
  toolbarContent: {
    paddingHorizontal: 16,
    gap: 16,
  },
  toolButton: {
    padding: 8,
    minWidth: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  toolButtonTextItalic: {
    fontSize: 16,
    fontStyle: 'italic',
    fontWeight: '500',
  },
  toolButtonTextUnder: {
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});