import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, ReflectionType, ReflectionDraft } from '../models/types';
import { useReflectionStore } from '../store/useReflectionStore';
import { Colors, Typography, Spacing, Radii, Shadows } from '../constants/theme';
import { StatusBadge } from '../components/StatusBadge';

type Nav = StackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { drafts, loadDrafts } = useReflectionStore();
  const [dailyDraft, setDailyDraft] = useState<ReflectionDraft | null>(null);
  const [weeklyDraft, setWeeklyDraft] = useState<ReflectionDraft | null>(null);

  useEffect(() => {
    loadDrafts();
  }, []);

  useEffect(() => {
    setDailyDraft(drafts.find((d) => d.reflection_type === 'daily') ?? null);
    setWeeklyDraft(drafts.find((d) => d.reflection_type === 'weekly') ?? null);
  }, [drafts]);

  function handleReflectionTap(type: ReflectionType) {
    const existingDraft = type === 'daily' ? dailyDraft : weeklyDraft;
    if (existingDraft) {
      Alert.alert(
        'Resume Draft?',
        `You have an unfinished ${type} reflection. Would you like to continue it?`,
        [
          {
            text: 'Start New',
            style: 'destructive',
            onPress: () => navigation.navigate('InputMethod', { reflectionType: type }),
          },
          {
            text: 'Resume Draft',
            onPress: () => navigation.navigate('DraftEdit', { draftId: existingDraft.id }),
          },
        ]
      );
    } else {
      navigation.navigate('InputMethod', { reflectionType: type });
    }
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Your Reflection Space</Text>
        <Text style={styles.date}>{today}</Text>
      </View>

      {(dailyDraft || weeklyDraft) && (
        <View style={styles.draftsSection}>
          <Text style={styles.sectionTitle}>In Progress</Text>
          {dailyDraft && (
            <TouchableOpacity
              style={styles.draftBanner}
              onPress={() => navigation.navigate('DraftEdit', { draftId: dailyDraft.id })}
            >
              <View style={styles.draftBannerLeft}>
                <Text style={styles.draftBannerEmoji}>☀️</Text>
                <Text style={styles.draftBannerText}>Daily Reflection (draft)</Text>
              </View>
              <StatusBadge status="draft" />
            </TouchableOpacity>
          )}
          {weeklyDraft && (
            <TouchableOpacity
              style={styles.draftBanner}
              onPress={() => navigation.navigate('DraftEdit', { draftId: weeklyDraft.id })}
            >
              <View style={styles.draftBannerLeft}>
                <Text style={styles.draftBannerEmoji}>📅</Text>
                <Text style={styles.draftBannerText}>Weekly Reflection (draft)</Text>
              </View>
              <StatusBadge status="draft" />
            </TouchableOpacity>
          )}
        </View>
      )}

      <Text style={styles.sectionTitle}>Start a Reflection</Text>

      <TouchableOpacity
        style={[styles.reflectionCard, styles.dailyCard]}
        onPress={() => handleReflectionTap('daily')}
        activeOpacity={0.8}
      >
        <Text style={styles.cardEmoji}>☀️</Text>
        <View style={styles.cardText}>
          <Text style={styles.cardTitle}>Daily Reflection</Text>
          <Text style={styles.cardSubtitle}>
            Review what you accomplished today, challenges faced, and plans for tomorrow
          </Text>
        </View>
        <Text style={styles.cardArrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.reflectionCard, styles.weeklyCard]}
        onPress={() => handleReflectionTap('weekly')}
        activeOpacity={0.8}
      >
        <Text style={styles.cardEmoji}>📅</Text>
        <View style={styles.cardText}>
          <Text style={styles.cardTitle}>Weekly Reflection</Text>
          <Text style={styles.cardSubtitle}>
            Reflect on your week's accomplishments, wins, and focus areas for next week
          </Text>
        </View>
        <Text style={styles.cardArrow}>›</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    paddingVertical: Spacing.lg,
  },
  greeting: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  date: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  draftsSection: {
    marginBottom: Spacing.md,
  },
  draftBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.draftBg,
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.draft + '40',
  },
  draftBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  draftBannerEmoji: {
    fontSize: 20,
  },
  draftBannerText: {
    fontSize: Typography.base,
    fontWeight: Typography.medium,
    color: Colors.draft,
  },
  reflectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  dailyCard: {
    backgroundColor: Colors.primary,
  },
  weeklyCard: {
    backgroundColor: Colors.primaryDark,
  },
  cardEmoji: {
    fontSize: 36,
    marginRight: Spacing.md,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textInverse,
    marginBottom: Spacing.xs,
  },
  cardSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textInverse + 'CC',
    lineHeight: Typography.sm * 1.5,
  },
  cardArrow: {
    fontSize: 28,
    color: Colors.textInverse + '80',
    marginLeft: Spacing.sm,
  },
});
