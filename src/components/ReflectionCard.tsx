import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ReflectionRecord, ReflectionDraft } from '../models/types';
import { StatusBadge } from './StatusBadge';
import { Colors, Typography, Spacing, Radii, Shadows } from '../constants/theme';

interface RecordCardProps {
  record: ReflectionRecord;
  onPress: () => void;
}

interface DraftCardProps {
  draft: ReflectionDraft;
  onPress: () => void;
  onDiscard: () => void;
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getPreview(jsonContent: string): string {
  try {
    const content = JSON.parse(jsonContent) as Record<string, string>;
    const firstNonEmpty = Object.values(content).find((v) => v.trim().length > 0);
    return firstNonEmpty ? firstNonEmpty.slice(0, 100) + (firstNonEmpty.length > 100 ? '…' : '') : 'No content yet';
  } catch {
    return jsonContent.slice(0, 100);
  }
}

export function ReflectionRecordCard({ record, onPress }: RecordCardProps) {
  const typeLabel = record.reflection_type === 'daily' ? 'Daily Reflection' : 'Weekly Reflection';
  const date = formatDate(record.finalized_at);
  const preview = getPreview(record.final_content);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.typePill}>
          <Text style={styles.typeText}>
            {record.reflection_type === 'daily' ? '☀️' : '📅'} {typeLabel}
          </Text>
        </View>
        <StatusBadge status="final" />
      </View>
      <Text style={styles.date}>{date}</Text>
      <Text style={styles.preview} numberOfLines={2}>
        {preview}
      </Text>
    </TouchableOpacity>
  );
}

export function ReflectionDraftCard({ draft, onPress, onDiscard }: DraftCardProps) {
  const typeLabel = draft.reflection_type === 'daily' ? 'Daily Reflection' : 'Weekly Reflection';
  const date = formatDate(draft.updated_at);
  const preview = getPreview(draft.content);

  return (
    <TouchableOpacity style={[styles.card, styles.draftCard]} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.typePill}>
          <Text style={styles.typeText}>
            {draft.reflection_type === 'daily' ? '☀️' : '📅'} {typeLabel}
          </Text>
        </View>
        <StatusBadge status="draft" />
      </View>
      <Text style={styles.date}>Last edited {date}</Text>
      <Text style={styles.preview} numberOfLines={2}>
        {preview}
      </Text>
      <TouchableOpacity style={styles.discardButton} onPress={onDiscard}>
        <Text style={styles.discardText}>Discard draft</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  draftCard: {
    borderLeftWidth: 3,
    borderLeftColor: Colors.draft,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  typePill: {
    flexShrink: 1,
  },
  typeText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.primary,
  },
  date: {
    fontSize: Typography.xs,
    color: Colors.textTertiary,
    marginBottom: Spacing.xs,
  },
  preview: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.sm * 1.5,
  },
  discardButton: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
  },
  discardText: {
    fontSize: Typography.sm,
    color: Colors.danger,
    fontWeight: Typography.medium,
  },
});
