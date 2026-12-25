import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { useCommunityStore } from '../../components/CommunityStore';
import { displayDate, formatQuantity, getMealEstimate, localDateString } from '../../components/communityLogic';
import { Button, Card, DateField, Field, Heading, MealSelector, Screen, SectionTitle, palette } from '../../components/communityUi';
import { Ingredient, MealType } from '../../components/communityTypes';

export default function KitchenScreen() {
  const { data, saveIngredients } = useCommunityStore();
  const [date, setDate] = useState(localDateString());
  const [mealType, setMealType] = useState<MealType>('Lunch');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  if (!data) return null;

  const estimate = getMealEstimate(data.registrations, data.attendance, date, mealType);

  const save = async () => {
    let invalidName: string | null = null;
    const ingredients: Ingredient[] = data.ingredients.map((item) => {
      const amount = Number(drafts[item.id] ?? item.amount);
      if (!Number.isFinite(amount) || amount < 0 || amount > 5) invalidName = item.name;
      return { ...item, amount };
    });
    if (invalidName) {
      Alert.alert('Invalid quantity', `Enter a per-person amount from 0 to 5 for ${invalidName}.`);
      return;
    }
    if (await saveIngredients(ingredients)) Alert.alert('Kitchen settings saved', 'Your ingredient quantities per person are updated.');
  };

  const historyCopy = estimate.historicalAverage === null
    ? 'No previous attendance is recorded for this meal yet. The estimate matches current registrations.'
    : `Based on ${estimate.currentRegistrations} registrations and an average of ${Math.round(estimate.historicalAverage)} attendees from recent past meals.`;

  return (
    <Screen>
      <Heading title="Kitchen plan" subtitle="Estimate meals and prepare ingredients with less waste." />
      <DateField label="Meal date" value={date} onChange={setDate} />
      <View style={styles.mealSelect}>
        <Text style={styles.fieldLabel}>Meal service</Text>
        <MealSelector value={mealType} onChange={setMealType} />
      </View>
      <Card style={styles.estimateCard}>
        <View style={styles.estimateHeader}>
          <View>
            <Text style={styles.estimateEyebrow}>PREPARE FOR</Text>
            <Text style={styles.estimateValue}>{estimate.estimatedMeals}<Text style={styles.peopleUnit}> meals</Text></Text>
          </View>
          <View style={styles.estimateIcon}><Ionicons name="restaurant-outline" size={26} color={palette.white} /></View>
        </View>
        <Text style={styles.estimateMeta}>{mealType} · {displayDate(date)}</Text>
        <View style={styles.estimateDivider} />
        <View style={styles.registeredLine}>
          <Text style={styles.registeredCaption}>Current registrations</Text>
          <Text style={styles.registeredCount}>{estimate.currentRegistrations} people</Text>
        </View>
      </Card>
      <Card style={styles.explainCard}>
        <View style={styles.explainHeader}>
          <Ionicons name="information-circle-outline" size={19} color={palette.green} />
          <Text style={styles.explainTitle}>How we estimate</Text>
        </View>
        <Text style={styles.explainText}>
          {estimate.historicalAverage === null
            ? historyCopy
            : `${historyCopy} We use 65% current registrations + 35% recent average attendance, rounded to a whole meal.`}
        </Text>
      </Card>
      <View>
        <SectionTitle title="Ingredient calculator" />
        <Text style={styles.ingredientsIntro}>Set quantities per person. Totals update for {estimate.estimatedMeals} estimated meals.</Text>
        <View style={styles.ingredientList}>
          {data.ingredients.map((ingredient) => (
            <IngredientRow
              key={ingredient.id}
              ingredient={ingredient}
              amount={drafts[ingredient.id] ?? String(ingredient.amount)}
              estimate={estimate.estimatedMeals}
              onChange={(value) => setDrafts((current) => ({ ...current, [ingredient.id]: value }))}
            />
          ))}
        </View>
      </View>
      <Button title="Save ingredient quantities" icon="save-outline" onPress={() => void save()} />
    </Screen>
  );
}

function IngredientRow({
  ingredient,
  amount,
  estimate,
  onChange,
}: {
  ingredient: Ingredient;
  amount: string;
  estimate: number;
  onChange: (value: string) => void;
}) {
  return (
    <Card style={styles.ingredientRow}>
      <View style={styles.ingredientLabel}>
        <Text style={styles.ingredientName}>{ingredient.name}</Text>
        <Text style={styles.perPerson}>per person · {ingredient.unit}</Text>
      </View>
      <View style={styles.amountInput}>
        <Field label="" value={amount} onChangeText={onChange} keyboardType="decimal-pad" maxLength={6} />
      </View>
      <View style={styles.totalBlock}>
        <Text style={styles.totalCaption}>TOTAL</Text>
        <Text style={styles.totalAmount}>{formatQuantity((Number(amount) || 0) * estimate, ingredient.unit)}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  mealSelect: { gap: 8 },
  fieldLabel: { color: palette.ink, fontSize: 13, fontWeight: '700' },
  estimateCard: { backgroundColor: palette.green, borderColor: palette.green, padding: 20 },
  estimateHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  estimateEyebrow: { color: '#CDE5D4', fontSize: 10, letterSpacing: 1, fontWeight: '800' },
  estimateValue: { color: palette.white, fontSize: 39, fontWeight: '800', marginTop: 4 },
  peopleUnit: { fontSize: 17, fontWeight: '700' },
  estimateIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.17)', alignItems: 'center', justifyContent: 'center' },
  estimateMeta: { color: '#E0F0E4', fontSize: 12, fontWeight: '600', marginTop: 5 },
  estimateDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 15 },
  registeredLine: { flexDirection: 'row', justifyContent: 'space-between' },
  registeredCaption: { color: '#D8EADD', fontSize: 12 },
  registeredCount: { color: palette.white, fontSize: 12, fontWeight: '800' },
  explainCard: { backgroundColor: '#EEF5EC', borderColor: '#E0EDE0', gap: 8 },
  explainHeader: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  explainTitle: { color: palette.greenDark, fontSize: 13, fontWeight: '800' },
  explainText: { color: '#5E6E63', fontSize: 12, lineHeight: 18 },
  ingredientsIntro: { color: palette.muted, fontSize: 12, lineHeight: 18, marginTop: -4, marginBottom: 10 },
  ingredientList: { gap: 9 },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 12 },
  ingredientLabel: { flex: 1 },
  ingredientName: { color: palette.ink, fontSize: 13, fontWeight: '800' },
  perPerson: { color: palette.muted, fontSize: 10, marginTop: 3 },
  amountInput: { width: 68 },
  totalBlock: { width: 70, alignItems: 'flex-end' },
  totalCaption: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  totalAmount: { color: palette.greenDark, fontSize: 12, fontWeight: '800', marginTop: 4 },
});
