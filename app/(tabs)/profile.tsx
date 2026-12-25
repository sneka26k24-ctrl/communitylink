import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { useCommunityStore } from '../../components/CommunityStore';
import { Button, Card, Field, Heading, Screen, palette } from '../../components/communityUi';

export default function ProfileScreen() {
  const { data, saveProfile, clearDemoData } = useCommunityStore();
  const [name, setName] = useState<string | null>(null);
  const [communityName, setCommunityName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);

  if (!data) return null;
  const profileName = name ?? data.profile.name;
  const profileCommunityName = communityName ?? data.profile.communityName;
  const profilePhone = phone ?? data.profile.phone;

  const save = async () => {
    if (profileName.trim().length < 2 || profileCommunityName.trim().length < 2) {
      Alert.alert('Check your details', 'Add your name and community kitchen name.');
      return;
    }
    if (profilePhone.trim() && profilePhone.replace(/\D/g, '').length < 10) {
      Alert.alert('Check your phone number', 'Enter at least 10 digits or leave it blank.');
      return;
    }
    if (await saveProfile({ name: profileName.trim(), communityName: profileCommunityName.trim(), phone: profilePhone.trim() })) {
      Alert.alert('Profile saved', 'Your organizer details have been updated.');
    }
  };

  const confirmClear = () => Alert.alert(
    'Clear sample data?',
    'This permanently removes all current registrations, meal events and attendance records from this device. Your profile and ingredient settings will stay.',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear data',
        style: 'destructive',
        onPress: async () => {
          if (await clearDemoData()) Alert.alert('Sample data cleared', 'Your profile and ingredient settings were kept.');
        },
      },
    ],
  );

  return (
    <Screen>
      <Heading title="Your profile" subtitle="Personalize CommunityLink for your kitchen." />
      <View style={styles.profileHeader}>
        <View style={styles.profileAvatar}><Ionicons name="person" size={31} color={palette.green} /></View>
        <View style={styles.profileHeaderCopy}>
          <Text style={styles.profileName}>{data.profile.name}</Text>
          <Text style={styles.profileCommunity}>{data.profile.communityName}</Text>
        </View>
      </View>
      <Card style={styles.formCard}>
        <Text style={styles.sectionTitle}>Organizer details</Text>
        <View style={styles.fields}>
          <Field label="Your name" value={profileName} onChangeText={setName} placeholder="Organizer name" autoCapitalize="words" />
          <Field label="Community kitchen" value={profileCommunityName} onChangeText={setCommunityName} placeholder="Kitchen or community name" autoCapitalize="words" />
          <Field label="Phone number (optional)" value={profilePhone} onChangeText={setPhone} placeholder="Contact phone" keyboardType="phone-pad" maxLength={18} />
          <Button title="Save profile" icon="save-outline" onPress={() => void save()} />
        </View>
      </Card>
      <Card style={styles.infoCard}>
        <View style={styles.infoIcon}><Ionicons name="phone-portrait-outline" size={20} color={palette.green} /></View>
        <View style={styles.infoCopy}>
          <Text style={styles.infoTitle}>App information</Text>
          <Text style={styles.infoDescription}>CommunityLink helps community kitchens plan meals, record attendance and estimate ingredients.</Text>
          <Text style={styles.version}>Version 1.0 · Data stored on this device</Text>
        </View>
      </Card>
      <View style={styles.dataSection}>
        <Text style={styles.sectionTitle}>Local data</Text>
        <Text style={styles.dataDescription}>This device starts with example registrations and meal events. Manage them in Meals or clear all sample records here.</Text>
        <Button title="Clear registrations, events & attendance" icon="trash-outline" danger onPress={confirmClear} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileHeader: { borderRadius: 20, backgroundColor: palette.green, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 13 },
  profileAvatar: { width: 57, height: 57, borderRadius: 20, backgroundColor: '#E2F0E4', alignItems: 'center', justifyContent: 'center' },
  profileHeaderCopy: { flex: 1, gap: 4 },
  profileName: { color: palette.white, fontSize: 17, fontWeight: '800' },
  profileCommunity: { color: '#DDEEE2', fontSize: 11 },
  formCard: { gap: 13 },
  sectionTitle: { color: palette.ink, fontSize: 16, fontWeight: '800' },
  fields: { gap: 14 },
  infoCard: { flexDirection: 'row', gap: 12 },
  infoIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: palette.greenSoft, alignItems: 'center', justifyContent: 'center' },
  infoCopy: { flex: 1, gap: 5 },
  infoTitle: { color: palette.ink, fontSize: 14, fontWeight: '800' },
  infoDescription: { color: palette.muted, fontSize: 12, lineHeight: 18 },
  version: { color: palette.green, fontSize: 10, fontWeight: '700', marginTop: 2 },
  dataSection: { gap: 10 },
  dataDescription: { color: palette.muted, fontSize: 12, lineHeight: 18 },
});
