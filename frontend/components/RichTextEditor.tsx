import React, { useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Text, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../store/themeStore';

interface RichTextEditorProps {
  initialContent?: string;
  onContentChange: (text: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ 
  initialContent = '', 
  onContentChange, 
  placeholder = 'Start writing your note...' 
}: RichTextEditorProps) {
  const textInputRef = useRef<TextInput>(null);
  const { theme } = useThemeStore();
  const [content, setContent] = useState(initialContent);
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);

  const handleTextChange = (text: string) => {
    setContent(text);
    onContentChange(text);
  };

  const insertAtCursor = (beforeText: string, afterText: string = '') => {
    if (textInputRef.current) {
      // For now, append to end - in a real implementation you'd track cursor position
      const newText = content + beforeText + afterText;
      setContent(newText);
      onContentChange(newText);
    }
  };

  const wrapSelection = (beforeText: string, afterText: string) => {
    // Simple implementation - in a real app you'd wrap selected text
    insertAtCursor(beforeText, afterText);
  };

  const toolbarButtons = [
    {
      icon: 'bold',
      onPress: () => wrapSelection('**', '**'),
      label: 'Bold'
    },
    {
      icon: 'italic',
      onPress: () => wrapSelection('*', '*'),
      label: 'Italic'
    },
    {
      icon: 'underline',
      onPress: () => wrapSelection('<u>', '</u>'),
      label: 'Underline'
    },
    {
      icon: 'list',
      onPress: () => insertAtCursor('\n• '),
      label: 'Bullet List'
    },
    {
      icon: 'list-outline',
      onPress: () => insertAtCursor('\n1. '),
      label: 'Numbered List'
    },
    {
      icon: 'checkmark-circle-outline',
      onPress: () => insertAtCursor('\n☐ '),
      label: 'Checklist'
    },
    {
      icon: 'text-outline',
      onPress: () => insertAtCursor('\n# '),
      label: 'Heading'
    },
    {
      icon: 'code-slash',
      onPress: () => wrapSelection('`', '`'),
      label: 'Code'
    }
  ];

  return (
    <View style={styles.container}>
      <ScrollView style={styles.textContainer}>
        <TextInput
          ref={textInputRef}
          style={[styles.textInput, { 
            color: theme.text,
            backgroundColor: theme.background 
          }]}
          value={content}
          onChangeText={handleTextChange}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          multiline
          textAlignVertical="top"
          scrollEnabled={false}
        />
      </ScrollView>

      {isToolbarVisible && (
        <View style={[styles.toolbar, { 
          backgroundColor: theme.surface,
          borderTopColor: theme.border 
        }]}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.toolbarContent}
          >
            {toolbarButtons.map((button, index) => (
              <TouchableOpacity
                key={index}
                style={styles.toolButton}
                onPress={button.onPress}
              >
                <Ionicons 
                  name={button.icon as any} 
                  size={20} 
                  color={theme.text} 
                />
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.toolButton}
              onPress={() => setIsToolbarVisible(false)}
            >
              <Ionicons 
                name="chevron-down" 
                size={20} 
                color={theme.textSecondary} 
              />
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {!isToolbarVisible && (
        <TouchableOpacity
          style={[styles.showToolbarButton, { backgroundColor: theme.surface }]}
          onPress={() => setIsToolbarVisible(true)}
        >
          <Ionicons name="chevron-up" size={20} color={theme.text} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  textContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  textInput: {
    fontSize: 16,
    lineHeight: 24,
    minHeight: 300,
    textAlignVertical: 'top',
    padding: 12,
  },
  toolbar: {
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  toolbarContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  toolButton: {
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  showToolbarButton: {
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
});