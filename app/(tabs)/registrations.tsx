import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCommunityStore } from '../../components/CommunityStore';
import { displayDate, localDateString } from '../../components/communityLogic';
import { Button, Card, Heading, Screen, SectionTitle, palette, uiStyles } from '../../components/communityUi';
import { Registration } from '../../components/communityTypes';

function RegistrationCard({
  registration,
  onDelete,
}: {
  registration: Registration;
  onDelete: () => void;
}) {
  return (
    <Card style={styles.registrationCard}>
      <Pressable
        onPress={() => Alert.alert(
          registration.name,
          `${registration.mealType} · ${displayDate(registration.date)}\n${registration.people} ${registration.people === 1 ? 'person' : 'people'}\nPhone: ${registration.phone}`,
          [{ text: 'Close' }, { text: 'Edit', onPress: () => router.push({ pathname: '/registration', params: { id: registration.id } }) }],
        )}
        style={styles.registrationMain}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{registration.name.trim().charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.registrationInfo}>
          <Text style={styles.personName}>{registration.name}</Text>
          <Text style={styles.registrationMeta}>{registration.mealType} · {displayDate(registration.date)}</Text>
          <Text style={styles.registrationMeta}>{registration.phone}</Text>
        </View>
        <View style={styles.peopleBadge}>
          <Text style={styles.peopleNumber}>{registration.people}</Text>
          <Text style={styles.peopleCaption}>people</Text>
        </View>
      </Pressable>
      <View style={styles.cardActions}>
        <Pressable
          onPress={() => router.push({ pathname: '/registration', params: { id: registration.id } })}
          style={styles.actionButton}>
          <Ionicons name="create-outline" size={17} color={palette.green} />
          <Text style={styles.actionText}>Edit</Text>
        </Pressable>
        <Pressable onPress={onDelete} style={styles.actionButton}>
          <Ionicons name="trash-outline" size={16} color={palette.red} />
          <Text style={[styles.actionText, { color: palette.red }]}>Delete</Text>
        </Pressable>
      </View>
    </Card>
  );
}

export default function RegistrationsScreen() {
  const { data, deleteRegistration } = useCommunityStore();
  if (!data) return null;
  const registrations = [...data.registrations].sort((a, b) =>
    a.date === b.date ? a.name.localeCompare(b.name) : a.date.localeCompare(b.date),
  );
  const todayCount = registrations
    .filter((item) => item.date === localDateString())
    .reduce((sum, item) => sum + item.people, 0);

  const confirmDelete = (registration: Registration) => Alert.alert(
    'Delete registration?',
    `Remove ${registration.name}'s ${registration.mealType.toLowerCase()} registration?`,
    [
      { text: 'Keep', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void deleteRegistration(registration.id) },
    ],
  );

  return (
    <Screen>
      <Heading title="Registrations" subtitle="Keep every meal plan organized in one place." />
      <View style={styles.topCard}>
        <View style={styles.topCopy}>
          <Text style={styles.topCaption}>TODAY&apos;S MEAL LIST</Text>
          <Text style={styles.topNumber}>{todayCount}</Text>
          <Text style={styles.topDescription}>people registered across all meals</Text>
        </View>
        <View style={styles.topIcon}><Ionicons name="people" size={28} color={palette.white} /></View>
      </View>
      <Button title="Add a registration" icon="add" onPress={() => router.push('/registration')} />
      <View>
        <SectionTitle title={`All registrations · ${registrations.length}`} />
        {registrations.length ? (
          <View style={styles.list}>
            {registrations.map((registration) => (
              <RegistrationCard
                key={registration.id}
                registration={registration}
                onDelete={() => confirmDelete(registration)}
              />
            ))}
          </View>
        ) : (
          <Card style={styles.emptyCard}>
            <Ionicons name="clipboard-outline" size={32} color={palette.green} />
            <Text style={styles.emptyTitle}>No registrations yet</Text>
            <Text style={uiStyles.muted}>Add your first meal registration to start planning.</Text>
          </Card>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topCard: { minHeight: 140, borderRadius: 22, backgroundColor: palette.green, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topCopy: { flex: 1 },
  topCaption: { color: '#D5EBDD', fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  topNumber: { color: palette.white, fontSize: 38, fontWeight: '800', marginTop: 6 },
  topDescription: { color: '#E4F2E8', fontSize: 12, marginTop: 1 },
  topIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  list: { gap: 10 },
  registrationCard: { padding: 0, overflow: 'hidden' },
  registrationMain: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 11 },
  avatar: { width: 43, height: 43, borderRadius: 16, backgroundColor: palette.greenSoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: palette.greenDark, fontWeight: '800', fontSize: 17 },
  registrationInfo: { flex: 1, gap: 3 },
  personName: { color: palette.ink, fontWeight: '800', fontSize: 14 },
  registrationMeta: { color: palette.muted, fontSize: 11 },
  peopleBadge: { alignItems: 'center', minWidth: 42, borderRadius: 12, backgroundColor: '#F6F7F2', padding: 7 },
  peopleNumber: { color: palette.greenDark, fontSize: 17, fontWeight: '800' },
  peopleCaption: { color: palette.muted, fontSize: 9 },
  cardActions: { borderTopWidth: 1, borderTopColor: '#F1F2EF', flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 13, paddingVertical: 8, gap: 18 },
  actionButton: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 3 },
  actionText: { color: palette.green, fontSize: 12, fontWeight: '700' },
  emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 9 },
  emptyTitle: { color: palette.ink, fontSize: 15, fontWeight: '800' },
});
