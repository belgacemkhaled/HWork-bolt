import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Calendar, User, CalendarDays } from 'lucide-react-native';

const MONTHS = [
  { value: 1, label: 'Janvier' },
  { value: 2, label: 'Février' },
  { value: 3, label: 'Mars' },
  { value: 4, label: 'Avril' },
  { value: 5, label: 'Mai' },
  { value: 6, label: 'Juin' },
  { value: 7, label: 'Juillet' },
  { value: 8, label: 'Août' },
  { value: 9, label: 'Septembre' },
  { value: 10, label: 'Octobre' },
  { value: 11, label: 'Novembre' },
  { value: 12, label: 'Décembre' },
];

export default function ViewScreen() {
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const router = useRouter();

  const navigateToView = (type: 'nom' | 'planning') => {
    if (selectedMonth) {
      router.push(`/view/${type}?month=${selectedMonth}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Affichage</Text>
        <Text style={styles.subtitle}>Consultez vos plannings</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choisir le mois</Text>
          <View style={styles.monthGrid}>
            {MONTHS.map((month) => (
              <TouchableOpacity
                key={month.value}
                style={[
                  styles.monthButton,
                  selectedMonth === month.value && styles.monthButtonActive,
                ]}
                onPress={() => setSelectedMonth(month.value)}
              >
                <Text
                  style={[
                    styles.monthButtonText,
                    selectedMonth === month.value && styles.monthButtonTextActive,
                  ]}
                >
                  {month.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

       <View style={styles.section}>
          <Text style={styles.sectionTitle}>Options d&apos;affichage</Text>
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={[
                styles.optionButton,
                styles.nameViewButton,
                !selectedMonth && styles.optionButtonDisabled,
              ]}
              onPress={() => navigateToView('nom')}
              disabled={!selectedMonth}
            >
              <User size={24} color={selectedMonth ? '#FFFFFF' : '#9CA3AF'} />
              <Text
                style={[
                  styles.optionButtonText,
                  !selectedMonth && styles.optionButtonTextDisabled,
                ]}
              >
                Afficher par nom
              </Text>
            </TouchableOpacity>
           <TouchableOpacity
              style={[
                styles.optionButton,
                styles.planningViewButton,
                !selectedMonth && styles.optionButtonDisabled,
              ]}
              onPress={() => navigateToView('planning')}
              disabled={!selectedMonth}
            >
              <CalendarDays size={24} color={selectedMonth ? '#FFFFFF' : '#9CA3AF'} />
              <Text
                style={[
                  styles.optionButtonText,
                  !selectedMonth && styles.optionButtonTextDisabled,
                ]}
              >
                Afficher planning
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {selectedMonth && (
          <View style={styles.selectedMonthContainer}>
            <Calendar size={20} color="#3B82F6" />
            <Text style={styles.selectedMonthText}>
              Mois sélectionné : {MONTHS.find(m => m.value === selectedMonth)?.label}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 24,
    paddingTop: 12,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  monthButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    minWidth: 80,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  monthButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  monthButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  monthButtonTextActive: {
    color: '#FFFFFF',
  },
  optionsContainer: {
    gap: 16,
  },
  optionButton: {
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  nameViewButton: {
    backgroundColor: '#10B981',
  },
  planningViewButton: {
    backgroundColor: '#8B5CF6',
  },
  optionButtonDisabled: {
    backgroundColor: '#F3F4F6',
    shadowOpacity: 0,
    elevation: 0,
  },
  optionButtonText: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  optionButtonTextDisabled: {
    color: '#9CA3AF',
  },
  selectedMonthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBF4FF',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  selectedMonthText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#3B82F6',
    marginLeft: 8,
  },
});