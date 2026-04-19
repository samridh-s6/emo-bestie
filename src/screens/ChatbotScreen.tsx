import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Animated,
  SafeAreaView,
  ScrollView,
  Keyboard,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { GEMINI_API_KEY } from '@env';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

// Types
type Role = 'user' | 'model';

interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: Date;
}

// Typing Indicator Component
const TypingIndicator = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const cycle = (anim: Animated.Value) => {
      return Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]);
    };

    Animated.loop(
      Animated.sequence([
        cycle(dot1),
        Animated.delay(100),
        cycle(dot2),
        Animated.delay(100),
        cycle(dot3),
      ])
    ).start();
  }, []);

  const renderDot = (anim: Animated.Value) => (
    <Animated.View style={[styles.typingDot, { opacity: anim }]} />
  );

  return (
    <View style={[styles.messageBubble, styles.modelBubble, styles.typingBubble]}>
      <Text style={styles.avatar}>🫀</Text>
      <View style={styles.typingContent}>
        {renderDot(dot1)}
        {renderDot(dot2)}
        {renderDot(dot3)}
      </View>
    </View>
  );
};

export const ChatbotScreen = () => {
  const navigation = useNavigation();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const flatListRef = useRef<FlatList>(null);

  const initialMessage: Message = {
    id: Date.now().toString(),
    role: 'model',
    text: "Hey! I'm Bestie 💙 I'm here to help you feel your best. How are you feeling today?",
    timestamp: new Date(),
  };

  useEffect(() => {
    // Mount with initial message (in an inverted list, it belongs at the bottom)
    setMessages([initialMessage]);
  }, []);

  // Quick Action Chips
  const quickPrompts = [
    "I'm feeling stressed 😰",
    "Help me calm down 🧘",
    "What does low HRV mean?",
    "Give me a breathing exercise",
  ];

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    Keyboard.dismiss();
    setInputText('');

    const newUserMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text.trim(),
      timestamp: new Date(),
    };

    // Because list is inverted, new messages go to the start of the array
    const updatedMessages = [newUserMessage, ...messages];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      // Build API history (chronological order required by API)
      const conversationHistory = updatedMessages
        .slice()
        .reverse() // Put to chronological order
        .map((msg) => ({
          role: msg.role,
          parts: [{ text: msg.text }],
        }));

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{
              text: "You are Bestie, an empathetic, friendly AI health companion inside the Emo-Bestie app. You help users manage stress, understand their health metrics, suggest mindfulness exercises, and provide emotional support. Keep responses concise, warm, and supportive. Never provide medical diagnoses. Always encourage professional help for serious concerns."
            }]
          },
          contents: conversationHistory,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'API request failed');
      }

      const bestieReplyText = data.candidates[0].content.parts[0].text;

      const newBestieMessage: Message = {
        id: Date.now().toString(),
        role: 'model',
        text: bestieReplyText,
        timestamp: new Date(),
      };

      setMessages((prev) => [newBestieMessage, ...prev]);
    } catch (error) {
      console.error("Gemini Error:", error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'model',
        text: "Bestie is having a moment 😅 Try again?",
        timestamp: new Date(),
      };
      setMessages((prev) => [errorMessage, ...prev]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageRow, isUser ? styles.userRow : styles.modelRow]}>
        {!isUser && <Text style={styles.avatar}>🫀</Text>}
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.modelBubble]}>
          <Text style={[styles.messageText, isUser ? styles.userText : styles.modelText]}>
            {item.text}
          </Text>
          <Text style={[styles.timestamp, isUser ? styles.userTimestamp : styles.modelTimestamp]}>
            {formatTime(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={styles.container}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={28} color={colors.accent} />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Bestie 💬</Text>
            <Text style={styles.headerSubtitle}>Your AI Health Companion</Text>
          </View>
          <View style={styles.spacer} />
        </View>

        {/* Suggested Prompts (Only show if no user messages sent yet) */}
        {messages.length === 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chipContainer}>
            {quickPrompts.map((prompt, index) => (
              <TouchableOpacity key={index} style={styles.chip} onPress={() => sendMessage(prompt)}>
                <Text style={styles.chipText}>{prompt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Chat List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          inverted
          contentContainerStyle={styles.flatListContent}
          keyboardShouldPersistTaps="handled"
        />

        {/* Typing Indicator */}
        {isLoading && (
          <View style={styles.typingContainer}>
             <TypingIndicator />
          </View>
        )}

        {/* Input Block */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.textInput}
            placeholder="Talk to your Bestie..."
            placeholderTextColor={colors.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity 
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]} 
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim()}
          >
            <MaterialCommunityIcons name="send" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primaryBackground,
  },
  container: {
    flex: 1,
    backgroundColor: colors.primaryBackground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backButton: {
    padding: 5,
  },
  spacer: {
    width: 38,
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.heading,
    fontSize: 22,
  },
  headerSubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  chipScroll: {
    maxHeight: 50,
    minHeight: 50,
  },
  chipContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    alignItems: 'center',
  },
  chip: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  chipText: {
    color: '#FFF',
    fontSize: 14,
  },
  flatListContent: {
    padding: 15,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 15,
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  modelRow: {
    justifyContent: 'flex-start',
  },
  avatar: {
    fontSize: 24,
    marginRight: 8,
    marginBottom: 4,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 14,
    borderRadius: 20,
  },
  userBubble: {
    backgroundColor: colors.accent,
    borderBottomRightRadius: 4,
  },
  modelBubble: {
    backgroundColor: colors.cardBackground,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: '#FFF',
  },
  modelText: {
    color: '#E0E0E0',
  },
  timestamp: {
    fontSize: 11,
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  userTimestamp: {
    color: 'rgba(255,255,255,0.7)',
  },
  modelTimestamp: {
    color: colors.textSecondary,
  },
  typingContainer: {
    paddingHorizontal: 15,
    marginBottom: 10,
    flexDirection: 'row',
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: colors.cardBackground,
    borderBottomLeftRadius: 4,
  },
  typingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 5,
    height: 20,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFF',
    marginHorizontal: 3,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    backgroundColor: colors.cardBackground,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  textInput: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 12,
    color: '#FFF',
    fontSize: 16,
    maxHeight: 120,
    minHeight: 45,
  },
  sendButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    marginBottom: 2,
  },
  sendButtonDisabled: {
    backgroundColor: 'rgba(233, 69, 96, 0.5)',
  },
});
