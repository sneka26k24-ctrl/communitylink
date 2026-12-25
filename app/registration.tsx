import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { useCommunityStore } from '../components/CommunityStore';
import { localDateString, mealTypes } from '../components/communityLogic';
import { Button, DateField, Field, MealSelector, Screen, palette } from '../components/communityUi';
import { MealType, Registration } from '../components/communityTypes';

export default function RegistrationFormScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { data, saveRegistration } = useCommunityStore();
  const existing = data?.registrations.find((item) => item.id === id);
  const [name, setName] = useState(existing?.name ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [date, setDate] = useState(existing?.date ?? localDateString());
  const [mealType, setMealType] = useState<MealType>(existing?.mealType ?? 'Lunch');
  const [people, setPeople] = useState(String(existing?.people ?? 1));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const phoneDigits = phone.replace(/\D/g, '');
    const count = Number(people);
    if (trimmedName.length < 2) nextErrors.name = 'Enter a name with at least 2 characters.';
    if (phoneDigits.length < 10 || phoneDigits.length > 15) nextErrors.phone = 'Enter a valid phone number (10–15 digits).';
    if (!mealTypes.includes(mealType)) nextErrors.mealType = 'Choose a meal.';
    if (!Number.isInteger(count) || count < 1 || count > 9999) nextErrors.people = 'Choose between 1 and 9,999 people.';
    const unchangedPastDate = existing?.date === date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (date < localDateString() && !unchangedPastDate)) {
      nextErrors.date = 'Choose today or a future date.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const registration: Registration = {
      id: existing?.id ?? `reg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: trimmedName,
      phone: phone.trim(),
      date,
      mealType,
      people: count,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    setSaving(true);
    const saved = await saveRegistration(registration);
    setSaving(false);
    if (saved) {
      Alert.alert(existing ? 'Registration updated' : 'Registration saved', `${trimmedName} is on the ${mealType.toLowerCase()} list.`);
      router.back();
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: existing ? 'Edit registration' : 'New registration', headerShown: true, headerBackTitle: 'Back' }} />
      <Screen>
        <View style={styles.intro}>
          <View style={styles.icon}><Text style={styles.iconLeaf}>✦</Text></View>
          <Text style={styles.title}>{existing ? 'Update meal details' : 'Reserve a meal'}</Text>
          <Text style={styles.subtitle}>A few details help the kitchen prepare the right amount.</Text>
        </View>
        <View style={styles.form}>
          <Field label="Full name" placeholder="e.g. Maya Sharma" value={name} onChangeText={setName} autoCapitalize="words" error={errors.name} />
          <Field label="Phone number" placeholder="10-digit mobile number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={18} error={errors.phone} />
          <View style={styles.mealField}>
            <Text style={styles.label}>Meal</Text>
            <MealSelector value={mealType} onChange={setMealType} />
          </View>
          <DateField
            label="Meal date"
            value={date}
            onChange={setDate}
            minimumDate={existing ? new Date(`${existing.date}T12:00:00`) : new Date()}
          />
          {errors.date ? <Text style={styles.error}>{errors.date}</Text> : null}
          <Field
            label="Number of people"
            placeholder="1"
            value={people}
            onChangeText={setPeople}
            keyboardType="number-pad"
            maxLength={4}
            error={errors.people}
          />
          <Text style={styles.duplicateNote}>One phone number can be registered once per meal and date.</Text>
          <Button title={saving ? 'Saving…' : existing ? 'Save changes' : 'Confirm registration'} icon="checkmark" onPress={() => void save()} disabled={saving} />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  intro: { alignItems: 'center', paddingVertical: 8, gap: 8 },
  icon: { width: 50, height: 50, borderRadius: 18, backgroundColor: palette.green, alignItems: 'center', justifyContent: 'center' },
  iconLeaf: { color: palette.white, fontSize: 24, fontWeight: '800' },
  title: { color: palette.ink, fontSize: 22, fontWeight: '800', marginTop: 2 },
  subtitle: { color: palette.muted, fontSize: 13, textAlign: 'center', lineHeight: 19, maxWidth: 280 },
  form: { gap: 16 },
  mealField: { gap: 7 },
  label: { color: palette.ink, fontSize: 13, fontWeight: '700' },
  error: { color: palette.red, fontSize: 12, marginTop: -11 },
  duplicateNote: { color: palette.muted, fontSize: 12, lineHeight: 18, marginTop: -5 },
});
