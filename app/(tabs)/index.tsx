import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCommunityStore } from '../../components/CommunityStore';
import { attendanceForDate, displayDate, getMealEstimate, localDateString, mealTypes } from '../../components/communityLogic';
import { Card, Heading, Screen, SectionTitle, StatCard, palette } from '../../components/communityUi';

export default function HomeScreen() {
  const { data } = useCommunityStore();
  if (!data) return null;

  const today = localDateString();
  const registeredToday = data.registrations
    .filter((item) => item.date === today)
    .reduce((sum, item) => sum + item.people, 0);
  const estimatedToday = mealTypes.reduce(
    (sum, meal) => sum + getMealEstimate(data.registrations, data.attendance, today, meal).estimatedMeals,
    0,
  );
  const attendanceToday = attendanceForDate(data.registrations, data.attendance, today);
  const upcoming = data.events
    .filter((event) => event.date >= today)
    .sort((first, second) => first.date.localeCompare(second.date))
    .slice(0, 3);

  return (
    <Screen>
      <View style={styles.brandRow}>
        <View style={styles.brand}>
          <View style={styles.brandIcon}><Ionicons name="leaf" size={19} color={palette.white} /></View>
          <Text style={styles.brandName}>CommunityLink</Text>
        </View>
        <Pressable onPress={() => router.navigate('/(tabs)/profile')} style={styles.profileButton}>
          <Ionicons name="person-outline" size={19} color={palette.greenDark} />
        </Pressable>
      </View>
      <Heading
        title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${data.profile.name.split(' ')[0]}`}
        subtitle="A little planning makes a big difference."
      />
      <View style={styles.heroCard}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroEyebrow}>TODAY · {displayDate(today).toUpperCase()}</Text>
          <Text style={styles.heroTitle}>A meal shared{'\n'}brings us closer.</Text>
          <Text style={styles.heroCaption}>{data.profile.communityName}</Text>
        </View>
        <View style={styles.heroArt}>
          <View style={styles.heroCircle}><Ionicons name="restaurant" size={30} color={palette.greenDark} /></View>
          <View style={styles.heroDot} />
        </View>
      </View>
      <View style={styles.stats}>
        <StatCard label="REGISTERED" value={registeredToday} icon="people-outline" />
        <StatCard label="MEALS TO PREPARE" value={estimatedToday} icon="fast-food-outline" accent />
        <StatCard label="ATTENDED" value={attendanceToday.attended} icon="checkmark-circle-outline" />
      </View>
      <Card style={styles.prepCard}>
        <View style={styles.prepIcon}>
          <Ionicons name={estimatedToday ? 'checkmark-circle-outline' : 'time-outline'} size={20} color={palette.green} />
        </View>
        <View style={styles.prepCopy}>
          <Text style={styles.prepTitle}>Meal preparation status</Text>
          <Text style={styles.prepStatus}>{estimatedToday ? 'Plan ready' : 'Waiting for registrations'}</Text>
          <Text style={styles.prepDetail}>
            {registeredToday} registered · {attendanceToday.attended} attended today
          </Text>
        </View>
      </Card>
      <View>
        <SectionTitle title="Quick actions" />
        <View style={styles.quickGrid}>
          <QuickAction icon="person-add-outline" label="Register a meal" caption="Plan a visit" onPress={() => router.push('/registration')} />
          <QuickAction icon="clipboard-outline" label="Meal list" caption="Manage sign-ups" onPress={() => router.navigate('/(tabs)/registrations')} />
          <QuickAction icon="checkmark-done-outline" label="Take attendance" caption="Record arrivals" onPress={() => router.navigate('/(tabs)/attendance')} />
          <QuickAction icon="calculator-outline" label="Kitchen plan" caption="Estimate & ingredients" onPress={() => router.navigate('/(tabs)/kitchen')} />
        </View>
      </View>
      <View>
        <SectionTitle title="Upcoming meal events" />
        {upcoming.length ? (
          <View style={styles.eventList}>
            {upcoming.map((event) => (
              <Card key={event.id} style={styles.eventCard}>
                <View style={styles.eventIcon}><Ionicons name="calendar-outline" size={19} color={palette.green} /></View>
                <View style={styles.eventCopy}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <Text style={styles.eventMeta}>{displayDate(event.date)} · {event.time}</Text>
                  <Text style={styles.eventDescription}>{event.description}</Text>
                </View>
              </Card>
            ))}
          </View>
        ) : (
          <Card style={styles.noEvents}>
            <Text style={styles.noEventsTitle}>No upcoming events</Text>
            <Text style={styles.noEventsCopy}>Meal registrations still show in your meal list.</Text>
          </Card>
        )}
      </View>
      <Pressable onPress={() => router.navigate('/(tabs)/kitchen')} style={styles.insight}>
        <View style={styles.insightIcon}><Ionicons name="leaf-outline" size={18} color={palette.green} /></View>
        <View style={styles.insightCopy}>
          <Text style={styles.insightTitle}>Plan thoughtfully, waste less</Text>
          <Text style={styles.insightSubtitle}>Use recent attendance to fine-tune your kitchen estimate.</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={palette.green} />
      </Pressable>
    </Screen>
  );
}

function QuickAction({
  icon,
  label,
  caption,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  caption: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}>
      <View style={styles.quickIcon}><Ionicons name={icon} size={19} color={palette.green} /></View>
      <Text style={styles.quickTitle}>{label}</Text>
      <Text style={styles.quickCaption}>{caption}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: -8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandIcon: { width: 35, height: 35, borderRadius: 12, backgroundColor: palette.green, alignItems: 'center', justifyContent: 'center' },
  brandName: { color: palette.ink, fontSize: 17, fontWeight: '800' },
  profileButton: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.white },
  heroCard: { minHeight: 172, borderRadius: 23, backgroundColor: '#EAF3E7', padding: 19, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  heroCopy: { flex: 1, zIndex: 1 },
  heroEyebrow: { color: palette.green, fontSize: 9, letterSpacing: 0.9, fontWeight: '800' },
  heroTitle: { color: palette.greenDark, fontSize: 23, fontWeight: '800', lineHeight: 28, marginTop: 10 },
  heroCaption: { color: '#687C6D', fontSize: 11, marginTop: 9, maxWidth: 200 },
  heroArt: { width: 90, height: 115, justifyContent: 'center', alignItems: 'center' },
  heroCircle: { width: 68, height: 68, borderRadius: 25, backgroundColor: '#D5E8D4', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] },
  heroDot: { position: 'absolute', right: 2, top: 9, width: 16, height: 16, borderRadius: 8, backgroundColor: '#C4DBBA' },
  stats: { flexDirection: 'row', gap: 8 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  quickCard: { width: '47%', minHeight: 112, borderRadius: 17, backgroundColor: palette.white, borderWidth: 1, borderColor: '#EFF1EC', padding: 13 },
  pressed: { opacity: 0.75 },
  quickIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.greenSoft, marginBottom: 8 },
  quickTitle: { color: palette.ink, fontSize: 12, fontWeight: '800' },
  quickCaption: { color: palette.muted, fontSize: 10, marginTop: 3 },
  prepCard: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  prepIcon: { width: 39, height: 39, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.greenSoft },
  prepCopy: { flex: 1, gap: 3 },
  prepTitle: { color: palette.muted, fontSize: 10, fontWeight: '700' },
  prepStatus: { color: palette.ink, fontSize: 13, fontWeight: '800' },
  prepDetail: { color: palette.muted, fontSize: 10 },
  eventList: { gap: 9 },
  eventCard: { flexDirection: 'row', gap: 11, padding: 13 },
  eventIcon: { width: 39, height: 39, borderRadius: 14, backgroundColor: palette.greenSoft, alignItems: 'center', justifyContent: 'center' },
  eventCopy: { flex: 1, gap: 3 },
  eventTitle: { color: palette.ink, fontSize: 13, fontWeight: '800' },
  eventMeta: { color: palette.green, fontSize: 11, fontWeight: '700' },
  eventDescription: { color: palette.muted, fontSize: 10, lineHeight: 15 },
  noEvents: { gap: 5 },
  noEventsTitle: { color: palette.ink, fontSize: 13, fontWeight: '800' },
  noEventsCopy: { color: palette.muted, fontSize: 11 },
  insight: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 17, padding: 14, backgroundColor: '#EFF5EB' },
  insightIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#DCECDC' },
  insightCopy: { flex: 1, gap: 3 },
  insightTitle: { color: palette.greenDark, fontSize: 12, fontWeight: '800' },
  insightSubtitle: { color: '#708074', fontSize: 10, lineHeight: 15 },
});
