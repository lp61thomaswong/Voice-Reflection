import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, ReflectionDraft } from '../models/types';
import { useReflectionStore } from '../store/useReflectionStore';
import { getTemplate } from '../constants/templates';
import { getDraft } from '../services/database';
import { Colors, Typography, Spacing, Radii, Shadows } from '../constants/theme';

type Nav = StackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'Confirm'>;

export function ConfirmScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { draftId } = route.params;
  const { finalizeDraft } = useReflectionStore();

  const [draft, setDraft] = useState<ReflectionDraft | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    getDraft(draftId).then((d) => {
      if (!d) {
        Alert.alert('Error', 'Draft not found.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
        return;
      }
      setDraft(d);
    });
  }, [draftId]);

  async function handleConfirm() {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await finalizeDraft(draftId);
      // Pop back to tabs (History)
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (err) {
      setIsSaving(false);
      Alert.alert('Save Failed', 'Could not save your reflection. Please try again.');
    }
  }

  if (!draft) return null;

  const template = getTemplate(draft.reflection_type);
  const content = JSON.parse(draft.content) as Record<string, string>;
  const typeLabel = draft.reflection_type === 'daily' ? '☀️ Daily Reflection' : '📅 Weekly Reflection';
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.typeLabel}>{typeLabel}</Text>
            <Text style={styles.date}>{date}</Text>
          </View>

          {template.map((section) => {
            const text = content[section.key]?.trim();
            if (!text) return null;
            return (
              <View key={section.key} style={styles.section}>
                <Text style={styles.sectionLabel}>{section.label}</Text>
                <Text style={styles.sectionText}>{text}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            This reflection will be permanently saved once you tap "Save Reflection".
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.goBack()}
            disabled={isSaving}
          >
            <Text style={styles.editButtonText}>← Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveButton, isSaving && styles.savingButton]}
            onPress={handleConfirm}
            disabled={isSaving}
          >
            <Text style={styles.saveButtonText}>
              {isSaving ? 'Saving…' : 'Save Reflection'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    ...Shadows.md,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.md,
    marginBottom: Spacing.md,
  },
  typeLabel: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  date: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  sectionText: {
    fontSize: Typography.base,
    color: Colors.textPrimary,
    lineHeight: Typography.base * 1.6,
  },
  notice: {
    backgroundColor: Colors.finalBg,
    borderRadius: Radii.sm,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.final + '40',
  },
  noticeText: {
    fontSize: Typography.sm,
    color: Colors.final,
    textAlign: 'center',
  },
  actions: {
    gap: Spacing.sm,
  },
  editButton: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  editButtonText: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  saveButton: {
    backgroundColor: Colors.final,
    borderRadius: Radii.md,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  savingButton: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textInverse,
  },
});
