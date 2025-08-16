import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert, Dimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';

interface ClientData {
  id: string;
  horaires: string;
  date: string;
  nom: string;
  hotel: string;
}

interface PlanningData {
  [hotel: string]: {
    [day: string]: ClientData[];
  };
}

const MONTHS = [
  '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const DAYS_IN_MONTH = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export default function PlanningScreen() {
  const { month } = useLocalSearchParams();
  const [planningData, setPlanningData] = useState<PlanningData>({});
  const [hotels, setHotels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const screenWidth = Dimensions.get('window').width;
  const cellWidth = Math.max(120, (screenWidth - 80) / Math.min(hotels.length || 1, 3));

  useEffect(() => {
    loadPlanningData();
  }, [month]);

  const loadPlanningData = async () => {
    if (!month) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clients')
        .select(`
          id,
          horaires,
          date,
          noms!inner(nom),
          hotels!inner(hotel)
        `)
        .like('date', `%/${month.toString().padStart(2, '0')}/%`)
        .order('date');

      if (error) throw error;

      const clientsData: ClientData[] = data?.map(item => ({
  id: item.id,
  horaires: item.horaires,
  date: item.date,
  nom: item.noms?.[0]?.nom,      // Correction ici
  hotel: item.hotels?.[0]?.hotel // Correction similaire pour hotels
})) || [];

      // Group by hotel and day
      const grouped: PlanningData = {};
      const hotelSet = new Set<string>();

      clientsData.forEach(client => {
        const hotel = client.hotel;
        const day = client.date.split('/')[0]; // Extract day from dd/mm/yyyy
        
        hotelSet.add(hotel);
        
        if (!grouped[hotel]) {
          grouped[hotel] = {};
        }
        if (!grouped[hotel][day]) {
          grouped[hotel][day] = [];
        }
        grouped[hotel][day].push(client);
      });

      setPlanningData(grouped);
      setHotels(Array.from(hotelSet).sort());
    } catch (error: any) {
      Alert.alert('Erreur', 'Impossible de charger le planning');
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (monthNum: number, year: number = new Date().getFullYear()) => {
    if (monthNum === 2 && ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)) {
      return 29; // Leap year
    }
    return DAYS_IN_MONTH[monthNum];
  };

  const renderCell = (hotel: string, day: number) => {
    const dayStr = day.toString();
    const clients = planningData[hotel]?.[dayStr] || [];
    
    return (
      <View key={`${hotel}-${day}`} style={[styles.cell, { width: cellWidth }]}>
        {clients.slice(0, 3).map((client, index) => (
          <View key={client.id} style={styles.clientSlot}>
            <Text style={styles.clientSlotName}>{client.nom}</Text>
            <Text style={styles.clientSlotTime}>{client.horaires}</Text>
          </View>
        ))}
        {clients.length > 3 && (
          <Text style={styles.moreClients}>+{clients.length - 3}</Text>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Chargement du planning...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const monthNum = parseInt(month as string);
  const daysInMonth = getDaysInMonth(monthNum);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Planning du mois de {MONTHS[monthNum]} {new Date().getFullYear()}
        </Text>
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.tableContainer}
      >
        <View style={styles.table}>
          {/* Header row */}
          <View style={styles.headerRow}>
            <View style={styles.dayHeader}>
              <Text style={styles.headerText}>Jour</Text>
            </View>
            {hotels.map(hotel => (
              <View key={hotel} style={[styles.hotelHeader, { width: cellWidth }]}>
                <Text style={styles.headerText} numberOfLines={2}>{hotel}</Text>
              </View>
            ))}
          </View>

          {/* Data rows */}
          <ScrollView showsVerticalScrollIndicator={false}>
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
              <View key={day} style={styles.row}>
                <View style={styles.dayCell}>
                  <Text style={styles.dayText}>{day}</Text>
                </View>
                {hotels.map(hotel => renderCell(hotel, day))}
              </View>
            ))}
          </ScrollView>
        </View>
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
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  tableContainer: {
    flex: 1,
  },
  table: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
  },
  dayHeader: {
    width: 60,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  hotelHeader: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  headerText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#374151',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dayCell: {
    width: 60,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  dayText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#374151',
  },
  cell: {
    minHeight: 80,
    padding: 4,
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  clientSlot: {
    backgroundColor: '#EBF4FF',
    borderRadius: 4,
    padding: 4,
    marginBottom: 2,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  clientSlotName: {
    fontSize: 11,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
  },
  clientSlotTime: {
    fontSize: 9,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  moreClients: {
    fontSize: 10,
    fontFamily: 'Inter-Medium',
    color: '#8B5CF6',
    textAlign: 'center',
    marginTop: 2,
  },
});