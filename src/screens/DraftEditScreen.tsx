import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, ReflectionDraft } from '../models/types';
import { useReflectionStore } from '../store/useReflectionStore';
import { TemplateSection } from '../components/TemplateSection';
import { StatusBadge } from '../components/StatusBadge';
import { getTemplate } from '../constants/templates';
import { Colors, Typography, Spacing, Radii, Shadows } from '../constants/theme';
import { getDraft } from '../services/database';

type Nav = StackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'DraftEdit'>;

const AUTOSAVE_DELAY = 3000;

export function DraftEditScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { draftId } = route.params;

  const { updateDraft, deleteDraft } = useReflectionStore();

  const [draft, setDraft] = useState<ReflectionDraft | null>(null);
  const [content, setContent] = useState<Record<string, string>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentRef = useRef<Record<string, string>>({});

  // Load draft on mount
  useEffect(() => {
    async function load() {
      const d = await getDraft(draftId);
      if (!d) {
        Alert.alert('Error', 'Draft not found.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
        return;
      }
      setDraft(d);
      const parsed = JSON.parse(d.content) as Record<string, string>;
      setContent(parsed);
      contentRef.current = parsed;
    }
    load();
  }, [draftId]);

  // Autosave on content change
  useEffect(() => {
    if (!hasChanges) return;
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(async () => {
      await updateDraft(draftId, contentRef.current);
      setHasChanges(false);
      setLastSaved(new Date());
    }, AUTOSAVE_DELAY);
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [hasChanges, content]);

  // Save before navigating away
  useFocusEffect(
    useCallback(() => {
      return () => {
        if (hasChanges) {
          updateDraft(draftId, contentRef.current).catch(() => {});
        }
      };
    }, [hasChanges, draftId])
  );

  function handleSectionChange(key: string, text: string) {
    const updated = { ...contentRef.current, [key]: text };
    contentRef.current = updated;
    setContent(updated);
    setHasChanges(true);
  }

  async function handleSaveAndReview() {
    // Save immediately before proceeding
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    await updateDraft(draftId, contentRef.current);
    setHasChanges(false);

    const allText = Object.values(contentRef.current).join(' ').trim();
    if (allText.length < 10) {
      Alert.alert(
        'Too Short',
        'Please add some content to your reflection before saving.',
        [{ text: 'OK' }]
      );
      return;
    }
    navigation.navigate('Confirm', { draftId });
  }

  async function handleDiscard() {
    Alert.alert(
      'Discard Draft',
      'Are you sure you want to permanently delete this draft? This cannot be undone.',
      [
        { text: 'Keep Draft', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: async () => {
            if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
            await deleteDraft(draftId);
            navigation.popToTop();
          },
        },
      ]
    );
  }

  if (!draft) return null;

  const template = getTemplate(draft.reflection_type);
  const typeLabel = draft.reflection_type === 'daily' ? '☀️ Daily Reflection' : '📅 Weekly Reflection';
  const sourceLabel = draft.transcription_source === 'voice' ? '🎙️ From voice' : '✍️ Text';

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={100}
      >
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.typeLabel}>{typeLabel}</Text>
              <Text style={styles.sourceLabel}>{sourceLabel}</Text>
            </View>
            <StatusBadge status="draft" />
          </View>

          {lastSaved && (
            <Text style={styles.autosaveLabel}>
              Autosaved at {lastSaved.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          )}
          {hasChanges && <Text style={styles.autosaveLabel}>Unsaved changes…</Text>}

          {template.map((section) => (
            <TemplateSection
              key={section.key}
              label={section.label}
              placeholder={section.placeholder}
              value={content[section.key] ?? ''}
              onChangeText={(text) => handleSectionChange(section.key, text)}
            />
          ))}

          <View style={styles.actions}>
            <TouchableOpacity style={styles.reviewButton} onPress={handleSaveAndReview}>
              <Text style={styles.reviewButtonText}>Review & Confirm →</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.discardButton} onPress={handleDiscard}>
              <Text style={styles.discardButtonText}>Discard Draft</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  headerLeft: {
    flex: 1,
  },
  typeLabel: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  sourceLabel: {
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  autosaveLabel: {
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginBottom: Spacing.md,
    fontStyle: 'italic',
  },
  actions: {
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  reviewButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  reviewButtonText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textInverse,
  },
  discardButton: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.danger + '50',
  },
  discardButtonText: {
    fontSize: Typography.base,
    color: Colors.danger,
    fontWeight: Typography.medium,
  },
});
