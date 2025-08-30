import React, { useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Text } from 'react-native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../store/themeStore';

interface RichTextEditorProps {
  initialContent?: string;
  onContentChange: (html: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ 
  initialContent = '', 
  onContentChange, 
  placeholder = 'Start writing your note...' 
}: RichTextEditorProps) {
  const richTextRef = useRef<RichEditor>(null);
  const { theme } = useThemeStore();
  const [contentHeight, setContentHeight] = useState(200);

  const handleContentSizeChange = () => {
    if (richTextRef.current) {
      richTextRef.current.getContentHtml().then((html) => {
        onContentChange(html);
      });
    }
  };

  const handleHeightChange = (height: number) => {
    setContentHeight(Math.max(200, height));
  };

  const insertText = () => {
    richTextRef.current?.insertText('Hello World');
  };

  const customActions = [
    {
      key: 'fontSize',
      icon: 'text-outline',
      onPress: () => {
        // Toggle font size
        richTextRef.current?.setFontSize(18);
      }
    }
  ];

  return (
    <View style={styles.container}>
      <ScrollView style={styles.richTextContainer}>
        <RichEditor
          ref={richTextRef}
          style={[styles.richEditor, { 
            backgroundColor: theme.background,
            minHeight: contentHeight 
          }]}
          initialContentHTML={initialContent}
          onChange={onContentChange}
          onHeightChange={handleHeightChange}
          placeholder={placeholder}
          androidHardwareAccelerationDisabled={true}
          initialHeight={200}
          editorStyle={{
            backgroundColor: theme.background,
            color: theme.text,
            placeholderColor: theme.textSecondary,
            contentCSSText: `
              body { 
                background-color: ${theme.background}; 
                color: ${theme.text}; 
                font-size: 16px; 
                line-height: 1.5;
                padding: 12px;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              }
            `
          }}
        />
      </ScrollView>

      <RichToolbar
        editor={richTextRef}
        style={[styles.richToolbar, { 
          backgroundColor: theme.surface,
          borderTopColor: theme.border 
        }]}
        iconTint={theme.text}
        selectedIconTint={theme.primary}
        disabledIconTint={theme.textSecondary}
        actions={[
          actions.setBold,
          actions.setItalic,
          actions.setUnderline,
          actions.setStrikethrough,
          actions.heading1,
          actions.heading2,
          actions.insertBulletsList,
          actions.insertOrderedList,
          actions.blockquote,
          actions.alignLeft,
          actions.alignCenter,
          actions.alignRight,
          actions.code,
          actions.undo,
          actions.redo,
        ]}
        iconMap={{
          [actions.setBold]: ({ tintColor }: { tintColor: string }) => (
            <Text style={[styles.toolbarButton, { color: tintColor, fontWeight: 'bold' }]}>B</Text>
          ),
          [actions.setItalic]: ({ tintColor }: { tintColor: string }) => (
            <Text style={[styles.toolbarButton, { color: tintColor, fontStyle: 'italic' }]}>I</Text>
          ),
          [actions.setUnderline]: ({ tintColor }: { tintColor: string }) => (
            <Text style={[styles.toolbarButton, { color: tintColor, textDecorationLine: 'underline' }]}>U</Text>
          ),
          [actions.setStrikethrough]: ({ tintColor }: { tintColor: string }) => (
            <Text style={[styles.toolbarButton, { color: tintColor, textDecorationLine: 'line-through' }]}>S</Text>
          ),
          [actions.heading1]: ({ tintColor }: { tintColor: string }) => (
            <Text style={[styles.toolbarButton, { color: tintColor, fontSize: 16, fontWeight: 'bold' }]}>H1</Text>
          ),
          [actions.heading2]: ({ tintColor }: { tintColor: string }) => (
            <Text style={[styles.toolbarButton, { color: tintColor, fontSize: 14, fontWeight: 'bold' }]}>H2</Text>
          ),
          [actions.insertBulletsList]: ({ tintColor }: { tintColor: string }) => (
            <Ionicons name="list" size={18} color={tintColor} />
          ),
          [actions.insertOrderedList]: ({ tintColor }: { tintColor: string }) => (
            <Ionicons name="list-outline" size={18} color={tintColor} />
          ),
          [actions.blockquote]: ({ tintColor }: { tintColor: string }) => (
            <Ionicons name="chatbox-outline" size={18} color={tintColor} />
          ),
          [actions.alignLeft]: ({ tintColor }: { tintColor: string }) => (
            <Ionicons name="text" size={18} color={tintColor} />
          ),
          [actions.alignCenter]: ({ tintColor }: { tintColor: string }) => (
            <Ionicons name="text-outline" size={18} color={tintColor} />
          ),
          [actions.alignRight]: ({ tintColor }: { tintColor: string }) => (
            <Ionicons name="text" size={18} color={tintColor} />
          ),
          [actions.code]: ({ tintColor }: { tintColor: string }) => (
            <Ionicons name="code" size={18} color={tintColor} />
          ),
          [actions.undo]: ({ tintColor }: { tintColor: string }) => (
            <Ionicons name="arrow-undo" size={18} color={tintColor} />
          ),
          [actions.redo]: ({ tintColor }: { tintColor: string }) => (
            <Ionicons name="arrow-redo" size={18} color={tintColor} />
          ),
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  richTextContainer: {
    flex: 1,
  },
  richEditor: {
    flex: 1,
    minHeight: 200,
    borderWidth: 0,
  },
  richToolbar: {
    borderTopWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  toolbarButton: {
    fontSize: 16,
    fontWeight: '500',
    minWidth: 24,
    textAlign: 'center',
  },
});