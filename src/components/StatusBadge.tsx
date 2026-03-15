import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radii } from '../constants/theme';

interface Props {
  status: 'draft' | 'final';
}

export function StatusBadge({ status }: Props) {
  const isDraft = status === 'draft';
  return (
    <View style={[styles.badge, isDraft ? styles.draftBadge : styles.finalBadge]}>
      <Text style={[styles.text, isDraft ? styles.draftText : styles.finalText]}>
        {isDraft ? 'DRAFT' : 'SAVED'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.full,
  },
  draftBadge: {
    backgroundColor: Colors.draftBg,
    borderWidth: 1,
    borderColor: Colors.draft,
  },
  finalBadge: {
    backgroundColor: Colors.finalBg,
    borderWidth: 1,
    borderColor: Colors.final,
  },
  text: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    letterSpacing: 0.8,
  },
  draftText: {
    color: Colors.draft,
  },
  finalText: {
    color: Colors.final,
  },
});
