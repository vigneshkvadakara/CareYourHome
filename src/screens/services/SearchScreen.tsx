import { ChevronLeft, ChevronRight, SearchX } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  Chip,
  ChipGroup,
  EmptyState,
  IconButton,
  SearchInput,
  ServiceIcon,
} from '../../components';
import { SERVICES } from '../../data/services';
import type { RootScreenProps } from '../../navigation/types';
import { colors, gutter, maxContentWidth, spacing } from '../../theme';
import type { ServiceId } from '../../types/models';

interface Result {
  key: string;
  serviceId: ServiceId;
  subServiceId?: string;
  title: string;
  subtitle: string;
}

const POPULAR = ['Deep cleaning', 'Elderly parents', 'Switch', 'Tank', 'Inspection', 'Airport'];

function search(query: string): Result[] {
  const q = query.trim().toLowerCase();
  const all: Result[] = [];
  for (const s of SERVICES) {
    all.push({
      key: s.id,
      serviceId: s.id,
      title: s.name,
      subtitle: s.shortDescription,
    });
    for (const sub of s.subServices) {
      all.push({
        key: `${s.id}:${sub.id}`,
        serviceId: s.id,
        subServiceId: sub.id,
        title: sub.name,
        subtitle: `in ${s.name}`,
      });
    }
  }
  if (!q) {
    return all.filter(r => !r.subServiceId);
  }
  return all.filter(r => {
    const service = SERVICES.find(s => s.id === r.serviceId)!;
    const sub = service.subServices.find(x => x.id === r.subServiceId);
    const haystack = [r.title, r.subtitle, sub?.description ?? service.description]
      .join(' ')
      .toLowerCase();
    return q.split(/\s+/).every(word => haystack.includes(word));
  });
}

export function SearchScreen({ navigation }: RootScreenProps<'Search'>) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const results = useMemo(() => search(query), [query]);

  const openResult = (r: Result) => {
    if (r.serviceId === 'other') {
      navigation.navigate('OtherServiceRequest');
    } else if (r.subServiceId) {
      navigation.navigate('BookingFlow', {
        serviceId: r.serviceId,
        subServiceId: r.subServiceId,
      });
    } else {
      navigation.navigate('ServiceDetails', { serviceId: r.serviceId });
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.top}>
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
        />
        <View style={styles.flex}>
          <SearchInput value={query} onChangeText={setQuery} autoFocus />
        </View>
      </View>
      <FlatList
        data={results}
        keyExtractor={r => r.key}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
        ListHeaderComponent={
          query ? (
            <AppText variant="smallStrong" color={colors.textSecondary} style={styles.label}>
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </AppText>
          ) : (
            <View style={styles.popular}>
              <AppText variant="smallStrong" color={colors.textSecondary}>
                Popular searches
              </AppText>
              <ChipGroup>
                {POPULAR.map(term => (
                  <Chip key={term} label={term} onPress={() => setQuery(term)} />
                ))}
              </ChipGroup>
              <AppText variant="smallStrong" color={colors.textSecondary} style={styles.label}>
                All services
              </AppText>
            </View>
          )
        }
        ListEmptyComponent={
          <EmptyState
            icon={SearchX}
            title={`No matches for “${query.trim()}”`}
            message="Tell us what you need and our team will help."
            actionLabel="Request a service"
            onAction={() => navigation.navigate('OtherServiceRequest')}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => openResult(item)}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}, ${item.subtitle}`}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <ServiceIcon serviceId={item.serviceId} size={44} />
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{item.title}</AppText>
              <AppText variant="small" color={colors.textSecondary} numberOfLines={1}>
                {item.subtitle}
              </AppText>
            </View>
            <ChevronRight size={20} color={colors.textMuted} />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    width: '100%',
    maxWidth: maxContentWidth + gutter * 2,
    alignSelf: 'center',
  },
  content: {
    paddingHorizontal: gutter,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
  },
  popular: { gap: spacing.md, marginTop: spacing.sm },
  label: { marginTop: spacing.lg, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { opacity: 0.6 },
});
