import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import React, { PropsWithChildren, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { localDateString } from './communityLogic';

export const palette = {
  green: '#247A52',
  greenDark: '#15563A',
  greenSoft: '#E8F4EC',
  cream: '#F8F7F1',
  white: '#FFFFFF',
  ink: '#1C2A22',
  muted: '#738078',
  line: '#E6E9E3',
  orange: '#C77A28',
  red: '#B64B42',
};

export function Screen({ children, scroll = true, contentStyle }: PropsWithChildren<{
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}>) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.screenContent, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.screenContent, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.heading}>
      <Text style={styles.headingTitle}>{title}</Text>
      {subtitle ? <Text style={styles.headingSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  secondary = false,
  danger = false,
  disabled = false,
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  danger?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.buttonSecondary,
        danger && styles.buttonDanger,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
        style,
      ]}>
      {icon ? (
        <Ionicons
          name={icon}
          size={18}
          color={secondary ? palette.greenDark : danger ? palette.red : palette.white}
          style={styles.buttonIcon}
        />
      ) : null}
      <Text style={[
        styles.buttonText,
        secondary && styles.buttonTextSecondary,
        danger && styles.buttonTextDanger,
      ]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor="#A1AAA3"
        style={[styles.input, props.multiline && styles.multiline, error && styles.inputError]}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function DateField({
  label,
  value,
  onChange,
  minimumDate,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minimumDate?: Date;
}) {
  const [visible, setVisible] = useState(false);
  const selectedDate = new Date(`${value}T12:00:00`);
  const changeDate = (_event: DateTimePickerEvent, date?: Date) => {
    setVisible(Platform.OS === 'ios');
    if (date) onChange(localDateString(date));
  };

  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable onPress={() => setVisible(true)} style={styles.dateButton}>
        <Ionicons name="calendar-outline" size={19} color={palette.green} />
        <Text style={styles.dateText}>{selectedDate.toLocaleDateString(undefined, {
          weekday: 'short', month: 'long', day: 'numeric', year: 'numeric',
        })}</Text>
        <Ionicons name="chevron-down" size={17} color={palette.muted} />
      </Pressable>
      {visible ? (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={minimumDate}
          onChange={changeDate}
        />
      ) : null}
    </View>
  );
}

export function MealSelector({
  value,
  onChange,
}: {
  value: 'Breakfast' | 'Lunch' | 'Dinner';
  onChange: (value: 'Breakfast' | 'Lunch' | 'Dinner') => void;
}) {
  return (
    <View style={styles.mealRow}>
      {(['Breakfast', 'Lunch', 'Dinner'] as const).map((meal) => (
        <Pressable
          key={meal}
          onPress={() => onChange(meal)}
          style={[styles.mealChip, value === meal && styles.mealChipSelected]}>
          <Text style={[styles.mealChipText, value === meal && styles.mealChipTextSelected]}>
            {meal}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action}
    </View>
  );
}

export function StatCard({
  label,
  value,
  icon,
  accent = false,
}: {
  label: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  accent?: boolean;
}) {
  return (
    <View style={[styles.statCard, accent && styles.statCardAccent]}>
      <View style={[styles.statIcon, accent && styles.statIconAccent]}>
        <Ionicons name={icon} size={19} color={accent ? palette.white : palette.green} />
      </View>
      <Text style={[styles.statValue, accent && styles.statValueAccent]}>{value}</Text>
      <Text style={[styles.statLabel, accent && styles.statLabelAccent]}>{label}</Text>
    </View>
  );
}

export function ErrorBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <Pressable onPress={onDismiss} style={styles.errorBanner}>
      <Ionicons name="alert-circle-outline" size={18} color={palette.red} />
      <Text style={styles.errorBannerText}>{message}</Text>
      <Ionicons name="close" size={18} color={palette.red} />
    </Pressable>
  );
}

export function LoadingScreen({ message = 'Getting your kitchen ready…' }: { message?: string }) {
  return (
    <SafeAreaView style={styles.loading}>
      <View style={styles.brandMark}><Ionicons name="leaf" size={26} color={palette.white} /></View>
      <Text style={styles.brandName}>CommunityLink</Text>
      <ActivityIndicator color={palette.green} style={styles.spinner} />
      <Text style={styles.loadingText}>{message}</Text>
    </SafeAreaView>
  );
}

export const uiStyles = StyleSheet.create({
  muted: { color: palette.muted, fontSize: 13, lineHeight: 19 },
  row: { flexDirection: 'row', alignItems: 'center' },
  spaceBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.cream },
  screenContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 36, gap: 18 },
  heading: { gap: 4, marginBottom: 2 },
  headingTitle: { color: palette.ink, fontSize: 27, fontWeight: '800', letterSpacing: -0.5 },
  headingSubtitle: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  card: { backgroundColor: palette.white, borderRadius: 20, padding: 17, borderWidth: 1, borderColor: '#EFF1EC' },
  button: { minHeight: 48, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: palette.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  buttonSecondary: { backgroundColor: palette.greenSoft, borderWidth: 1, borderColor: '#D5E9DA' },
  buttonDanger: { backgroundColor: '#FFF0EE', borderWidth: 1, borderColor: '#F2D4D0' },
  buttonDisabled: { opacity: 0.5 },
  buttonPressed: { opacity: 0.8 },
  buttonText: { color: palette.white, fontSize: 14, fontWeight: '700' },
  buttonTextSecondary: { color: palette.greenDark },
  buttonTextDanger: { color: palette.red },
  buttonIcon: { marginRight: 8 },
  fieldWrap: { gap: 7 },
  fieldLabel: { color: palette.ink, fontSize: 13, fontWeight: '700' },
  input: { height: 50, borderRadius: 13, borderColor: palette.line, borderWidth: 1, backgroundColor: '#FCFCFA', paddingHorizontal: 14, color: palette.ink, fontSize: 15 },
  inputError: { borderColor: palette.red },
  multiline: { height: 92, paddingTop: 12, textAlignVertical: 'top' },
  fieldError: { color: palette.red, fontSize: 12 },
  dateButton: { height: 50, borderRadius: 13, borderColor: palette.line, borderWidth: 1, backgroundColor: '#FCFCFA', paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateText: { flex: 1, color: palette.ink, fontSize: 14, fontWeight: '600' },
  mealRow: { flexDirection: 'row', gap: 8 },
  mealChip: { flex: 1, borderRadius: 12, borderWidth: 1, borderColor: palette.line, paddingVertical: 11, alignItems: 'center', backgroundColor: palette.white },
  mealChipSelected: { backgroundColor: palette.green, borderColor: palette.green },
  mealChipText: { fontSize: 12, color: palette.muted, fontWeight: '700' },
  mealChipTextSelected: { color: palette.white },
  sectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { color: palette.ink, fontSize: 17, fontWeight: '800' },
  statCard: { flex: 1, minHeight: 116, borderRadius: 18, backgroundColor: palette.white, borderColor: '#EFF1EC', borderWidth: 1, padding: 14, justifyContent: 'space-between' },
  statCardAccent: { backgroundColor: palette.green, borderColor: palette.green },
  statIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.greenSoft },
  statIconAccent: { backgroundColor: 'rgba(255,255,255,0.18)' },
  statValue: { color: palette.ink, fontSize: 25, fontWeight: '800' },
  statValueAccent: { color: palette.white },
  statLabel: { color: palette.muted, fontSize: 11, fontWeight: '600' },
  statLabelAccent: { color: '#DDF0E4' },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 13, backgroundColor: '#FFF0EE' },
  errorBannerText: { flex: 1, color: palette.red, fontSize: 12, lineHeight: 17, fontWeight: '600' },
  loading: { flex: 1, backgroundColor: palette.cream, justifyContent: 'center', alignItems: 'center' },
  brandMark: { width: 56, height: 56, borderRadius: 19, backgroundColor: palette.green, alignItems: 'center', justifyContent: 'center' },
  brandName: { marginTop: 13, fontSize: 23, color: palette.ink, fontWeight: '800' },
  spinner: { marginTop: 28 },
  loadingText: { marginTop: 12, color: palette.muted, fontSize: 13 },
});
