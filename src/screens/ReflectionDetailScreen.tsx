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
import { RootStackParamList, ReflectionRecord } from '../models/types';
import { useReflectionStore } from '../store/useReflectionStore';
import { getTemplate } from '../constants/templates';
import { Colors, Typography, Spacing, Radii, Shadows } from '../constants/theme';

type Nav = StackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'ReflectionDetail'>;

export function ReflectionDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { recordId } = route.params;
  const { getRecord, deleteRecord } = useReflectionStore();

  const [record, setRecord] = useState<ReflectionRecord | null>(null);

  useEffect(() => {
    getRecord(recordId).then((r) => {
      if (!r) {
        Alert.alert('Not Found', 'This reflection could not be found.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
        return;
      }
      setRecord(r);
    });
  }, [recordId]);

  async function handleDelete() {
    Alert.alert(
      'Delete Reflection',
      'Are you sure you want to permanently delete this reflection? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteRecord(recordId);
            navigation.goBack();
          },
        },
      ]
    );
  }

  if (!record) return null;

  const template = getTemplate(record.reflection_type);
  const content = JSON.parse(record.final_content) as Record<string, string>;
  const typeLabel = record.reflection_type === 'daily' ? '☀️ Daily Reflection' : '📅 Weekly Reflection';
  const finalizedDate = new Date(record.finalized_at).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.typeLabel}>{typeLabel}</Text>
            <Text style={styles.date}>{finalizedDate}</Text>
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

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete Reflection</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    ...Shadows.md,
    marginBottom: Spacing.lg,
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
  deleteButton: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.danger + '50',
  },
  deleteButtonText: {
    fontSize: Typography.base,
    color: Colors.danger,
    fontWeight: Typography.medium,
  },
});
