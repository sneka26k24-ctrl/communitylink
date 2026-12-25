import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { useCommunityStore } from '../../components/CommunityStore';
import { attendanceForDate, createAttendanceRecord, displayDate, getRegistrationAttendance, localDateString, mealTypes } from '../../components/communityLogic';
import { Button, Card, DateField, Field, Heading, Screen, SectionTitle, palette, uiStyles } from '../../components/communityUi';
import { MealType, Registration } from '../../components/communityTypes';

export default function AttendanceScreen() {
  const { data, saveAttendance } = useCommunityStore();
  const [date, setDate] = useState(localDateString());
  const [meal, setMeal] = useState<MealType | 'All'>('All');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  if (!data) return null;

  const registrations = data.registrations.filter(
    (item) => item.date === date && (meal === 'All' || item.mealType === meal),
  );
  const totals = attendanceForDate(data.registrations, data.attendance, date, meal === 'All' ? undefined : meal);
  const saveOne = async (registration: Registration) => {
    const raw = drafts[registration.id] ?? String(getRegistrationAttendance(registration, data.attendance));
    const count = Number(raw);
    if (!Number.isInteger(count) || count < 0 || count > registration.people) {
      Alert.alert('Check the attendance count', `Enter a whole number from 0 to ${registration.people}.`);
      return;
    }
    const saved = await saveAttendance(createAttendanceRecord(registration, count));
    if (saved) Alert.alert('Attendance saved', `${count} of ${registration.people} marked present for ${registration.name}.`);
  };
  const markAll = async () => {
    for (const registration of registrations) {
      const saved = await saveAttendance(createAttendanceRecord(registration, registration.people));
      if (!saved) return;
    }
    Alert.alert('Attendance updated', 'Everyone on this meal list has been marked present.');
  };

  return (
    <Screen>
      <Heading title="Attendance" subtitle="Record who arrived and keep a reliable daily count." />
      <DateField label="Attendance date" value={date} onChange={setDate} />
      <View style={styles.mealFilters}>
        {(['All', ...mealTypes] as const).map((item) => (
          <Text key={item} onPress={() => setMeal(item)} style={[styles.filterChip, meal === item && styles.filterChipActive]}>
            {item}
          </Text>
        ))}
      </View>
      <View style={styles.statsRow}>
        <Card style={styles.totalCard}>
          <Text style={styles.totalLabel}>REGISTERED</Text>
          <Text style={styles.totalValue}>{totals.registered}</Text>
        </Card>
        <Card style={[styles.totalCard, styles.attendedCard]}>
          <Text style={styles.totalLabel}>ATTENDED</Text>
          <Text style={[styles.totalValue, { color: palette.green }]}>{totals.attended}</Text>
        </Card>
      </View>
      <View>
        <SectionTitle
          title={meal === 'All' ? `People · ${displayDate(date)}` : `${meal} · ${displayDate(date)}`}
          action={registrations.length ? (
            <Text onPress={() => void markAll()} style={styles.markAll}>Mark all present</Text>
          ) : null}
        />
        {registrations.length ? (
          <View style={styles.list}>
            {registrations.map((registration) => (
              <AttendanceRow
                key={registration.id}
                registration={registration}
                initial={drafts[registration.id] ?? String(getRegistrationAttendance(registration, data.attendance))}
                onChange={(value) => setDrafts((current) => ({ ...current, [registration.id]: value }))}
                onSave={() => void saveOne(registration)}
              />
            ))}
          </View>
        ) : (
          <Card style={styles.emptyCard}>
            <Ionicons name="people-outline" size={30} color={palette.green} />
            <Text style={styles.emptyTitle}>No meal list for this selection</Text>
            <Text style={uiStyles.muted}>Choose another date or add a registration first.</Text>
          </Card>
        )}
      </View>
    </Screen>
  );
}

function AttendanceRow({
  registration,
  initial,
  onChange,
  onSave,
}: {
  registration: Registration;
  initial: string;
  onChange: (value: string) => void;
  onSave: () => void;
}) {
  return (
    <Card style={styles.personCard}>
      <View style={styles.personTop}>
        <View style={styles.personAvatar}><Text style={styles.personInitial}>{registration.name.charAt(0).toUpperCase()}</Text></View>
        <View style={styles.personDetail}>
          <Text style={styles.personName}>{registration.name}</Text>
          <Text style={styles.personMeta}>{registration.mealType} · registered {registration.people}</Text>
        </View>
        <View style={styles.attendanceInput}>
          <Field
            label="Present"
            value={initial}
            onChangeText={onChange}
            keyboardType="number-pad"
            maxLength={2}
          />
        </View>
      </View>
      <Button title="Save attendance" secondary icon="checkmark-circle-outline" onPress={onSave} style={styles.saveButton} />
    </Card>
  );
}

const styles = StyleSheet.create({
  mealFilters: { flexDirection: 'row', gap: 7 },
  filterChip: { flex: 1, textAlign: 'center', overflow: 'hidden', borderRadius: 12, borderWidth: 1, borderColor: palette.line, paddingVertical: 10, color: palette.muted, backgroundColor: palette.white, fontSize: 12, fontWeight: '700' },
  filterChipActive: { backgroundColor: palette.green, borderColor: palette.green, color: palette.white },
  statsRow: { flexDirection: 'row', gap: 10 },
  totalCard: { flex: 1, minHeight: 96, gap: 7, backgroundColor: '#F2F4EE' },
  attendedCard: { backgroundColor: palette.greenSoft },
  totalLabel: { color: palette.muted, fontSize: 10, letterSpacing: 0.8, fontWeight: '800' },
  totalValue: { color: palette.ink, fontSize: 29, fontWeight: '800' },
  markAll: { color: palette.green, fontSize: 12, fontWeight: '700' },
  list: { gap: 10 },
  personCard: { gap: 12 },
  personTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  personAvatar: { width: 40, height: 40, borderRadius: 14, backgroundColor: palette.greenSoft, alignItems: 'center', justifyContent: 'center' },
  personInitial: { color: palette.greenDark, fontSize: 16, fontWeight: '800' },
  personDetail: { flex: 1, gap: 4 },
  personName: { color: palette.ink, fontSize: 14, fontWeight: '800' },
  personMeta: { color: palette.muted, fontSize: 11 },
  attendanceInput: { width: 84 },
  saveButton: { minHeight: 42 },
  emptyCard: { alignItems: 'center', gap: 9, paddingVertical: 25 },
  emptyTitle: { color: palette.ink, fontSize: 14, fontWeight: '800' },
});
