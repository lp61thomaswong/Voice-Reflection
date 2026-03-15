import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../models/types';
import { transcribeAudio } from '../services/transcription';
import { useReflectionStore } from '../store/useReflectionStore';
import { Colors, Typography, Spacing } from '../constants/theme';
import { getEmptyContent } from '../constants/templates';

type Nav = StackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'Transcription'>;

export function TranscriptionScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { audioUri, reflectionType } = route.params;
  const { createDraft } = useReflectionStore();
  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    didRun.current = true;

    async function process() {
      try {
        // Transcribe (stub in MVP — returns '')
        const transcribedText = await transcribeAudio(audioUri);

        // Build initial content
        const emptyContent = getEmptyContent(reflectionType);
        let initialContent = emptyContent;

        if (transcribedText.trim().length > 0) {
          // If real transcription returns text, put it in the first section
          const firstKey = Object.keys(emptyContent)[0];
          initialContent = { ...emptyContent, [firstKey]: transcribedText };
        }

        const draftId = await createDraft(reflectionType, 'voice', initialContent);
        navigation.replace('DraftEdit', { draftId });
      } catch (err) {
        Alert.alert(
          'Transcription Issue',
          'We could not transcribe your recording. You can edit your reflection manually.',
          [
            {
              text: 'Continue to Editor',
              onPress: async () => {
                const draftId = await createDraft(reflectionType, 'voice');
                navigation.replace('DraftEdit', { draftId });
              },
            },
            {
              text: 'Go Back',
              style: 'cancel',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    }

    process();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.title}>Processing your reflection…</Text>
        <Text style={styles.subtitle}>This will only take a moment.</Text>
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
  },
  title: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  subtitle: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
