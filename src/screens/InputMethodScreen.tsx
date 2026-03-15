import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../models/types';
import { useReflectionStore } from '../store/useReflectionStore';
import { Colors, Typography, Spacing, Radii, Shadows } from '../constants/theme';

type Nav = StackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'InputMethod'>;

export function InputMethodScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { reflectionType } = route.params;
  const { createDraft } = useReflectionStore();

  const typeLabel = reflectionType === 'daily' ? 'Daily' : 'Weekly';

  async function handleTextInput() {
    const draftId = await createDraft(reflectionType, 'text');
    navigation.replace('DraftEdit', { draftId });
  }

  function handleVoiceInput() {
    navigation.navigate('VoiceRecording', { reflectionType });
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.heading}>Start Your {typeLabel} Reflection</Text>
        <Text style={styles.subtitle}>How would you like to capture your reflection?</Text>

        <TouchableOpacity style={styles.methodCard} onPress={handleVoiceInput} activeOpacity={0.8}>
          <Text style={styles.methodEmoji}>🎙️</Text>
          <View style={styles.methodText}>
            <Text style={styles.methodTitle}>Voice Input</Text>
            <Text style={styles.methodDescription}>
              Speak your thoughts freely. Your reflection will be captured and you can edit it before saving.
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.methodCard} onPress={handleTextInput} activeOpacity={0.8}>
          <Text style={styles.methodEmoji}>✍️</Text>
          <View style={styles.methodText}>
            <Text style={styles.methodTitle}>Text Input</Text>
            <Text style={styles.methodDescription}>
              Type your reflection directly using guided prompts and structured sections.
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
    paddingTop: Spacing.xl,
  },
  heading: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    lineHeight: Typography.base * 1.5,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  methodEmoji: {
    fontSize: 36,
    marginRight: Spacing.md,
    marginTop: 2,
  },
  methodText: {
    flex: 1,
  },
  methodTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  methodDescription: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.sm * 1.6,
  },
});
