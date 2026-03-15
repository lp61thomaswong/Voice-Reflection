import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, ReflectionRecord, ReflectionDraft, ReflectionType } from '../models/types';
import { useReflectionStore } from '../store/useReflectionStore';
import { ReflectionRecordCard, ReflectionDraftCard } from '../components/ReflectionCard';
import { EmptyState } from '../components/EmptyState';
import { Colors, Typography, Spacing, Radii } from '../constants/theme';

type Nav = StackNavigationProp<RootStackParamList>;

type FilterType = 'all' | 'daily' | 'weekly';

export function HistoryScreen() {
  const navigation = useNavigation<Nav>();
  const { drafts, records, isLoading, loadDrafts, loadRecords, deleteDraft, searchRecords, getRecordsByType } =
    useReflectionStore();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [displayedRecords, setDisplayedRecords] = useState<ReflectionRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadDrafts();
      loadRecords();
    }, [])
  );

  useEffect(() => {
    async function applyFilters() {
      let result: ReflectionRecord[];
      if (search.trim().length > 1) {
        result = await searchRecords(search.trim());
      } else if (filter !== 'all') {
        result = await getRecordsByType(filter as ReflectionType);
      } else {
        result = records;
      }
      setDisplayedRecords(result);
    }
    applyFilters();
  }, [search, filter, records]);

  async function handleDiscardDraft(draftId: string) {
    Alert.alert('Discard Draft', 'Delete this unfinished draft?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: async () => {
          await deleteDraft(draftId);
        },
      },
    ]);
  }

  function renderHeader() {
    return (
      <>
        {drafts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>In Progress</Text>
            {drafts.map((d) => (
              <ReflectionDraftCard
                key={d.id}
                draft={d}
                onPress={() => navigation.navigate('DraftEdit', { draftId: d.id })}
                onDiscard={() => handleDiscardDraft(d.id)}
              />
            ))}
          </View>
        )}

        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search reflections…"
            placeholderTextColor={Colors.textTertiary}
            value={search}
            onChangeText={setSearch}
            clearButtonMode="while-editing"
          />
        </View>

        <View style={styles.filterRow}>
          {(['all', 'daily', 'weekly'] as FilterType[]).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterChipText, filter === f && styles.filterChipTextActive]}>
                {f === 'all' ? 'All' : f === 'daily' ? '☀️ Daily' : '📅 Weekly'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {displayedRecords.length > 0 && (
          <Text style={styles.sectionLabel}>
            {search ? `Results for "${search}"` : filter === 'all' ? 'All Reflections' : filter === 'daily' ? '☀️ Daily' : '📅 Weekly'}
          </Text>
        )}
      </>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={displayedRecords}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => (
          <ReflectionRecordCard
            record={item}
            onPress={() => navigation.navigate('ReflectionDetail', { recordId: item.id })}
          />
        )}
        ListEmptyComponent={
          search || filter !== 'all' ? (
            <EmptyState
              icon="🔍"
              title="No reflections found"
              subtitle="Try a different search or filter."
            />
          ) : (
            <EmptyState
              icon="📖"
              title="No saved reflections yet"
              subtitle="Start a reflection from the Home tab. Your saved reflections will appear here."
            />
          )
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => { loadDrafts(); loadRecords(); }}
            tintColor={Colors.primary}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
    flexGrow: 1,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  searchBar: {
    marginBottom: Spacing.sm,
  },
  searchInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    paddingHorizontal: Spacing.md,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  filterChipTextActive: {
    color: Colors.textInverse,
  },
});
