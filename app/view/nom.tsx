import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { User, Building, Clock, Users, Calendar } from 'lucide-react-native';

interface ClientData {
  id: string;
  horaires: string;
  date: string;
  nom: string;
  hotel: string;
}

interface HotelSummary {
  hotel: string;
  count: number;
}

const MONTHS = [
  '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export default function ViewByNomScreen() {
  const { month } = useLocalSearchParams();
  const [noms, setNoms] = useState<string[]>([]);
  const [selectedNom, setSelectedNom] = useState<string | null>(null);
  const [hotels, setHotels] = useState<HotelSummary[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<string | null>(null);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [selectedClient, setSelectedClient] = useState<ClientData | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);

  

  const loadNoms = async () => {
    if (!month) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('clients')
        .select(`
          noms!inner(nom)
        `)
        .like('date', `%/${month.toString().padStart(2, '0')}/%`);

      if (error) throw error;

      //const uniqueNoms = [...new Set(data?.map(item => item.noms.nom) || [])];
      //setNoms(uniqueNoms);
 type NomItem = { noms: { nom: string }[] };
const uniqueNoms = [
  ...new Set(
    ((data as NomItem[]) || [])
      .flatMap(item => item.noms.map(nomObj => nomObj.nom))
      .filter(nom => typeof nom === 'string' && nom.length > 0)
  ),
];
setNoms(uniqueNoms);
    } catch (error: any) {
      Alert.alert('Erreur', 'Impossible de charger les noms');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadNoms();
  }, [month, loadNoms]);

  const loadHotelsForNom = async (nom: string) => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select(`
          hotels!inner(hotel),
          noms!inner(nom)
        `)
        .eq('noms.nom', nom)
        .like('date', `%/${month.toString().padStart(2, '0')}/%`);

      if (error) throw error;

      const hotelCounts = data?.reduce((acc: { [key: string]: number }, item) => {
  // On prend le premier hôtel du tableau
  const hotelName = item.hotels?.[0]?.hotel;
  if (hotelName) {
    acc[hotelName] = (acc[hotelName] || 0) + 1;
  }
  return acc;
}, {}) || {};

      const hotelSummaries: HotelSummary[] = Object.entries(hotelCounts).map(([hotel, count]) => ({
        hotel,
        count
      }));

      setHotels(hotelSummaries);
    } catch (error: any) {
      Alert.alert('Erreur', 'Impossible de charger les hôtels');
    }
  };

  const loadClientsForHotel = async (nom: string, hotel: string) => {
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
        .eq('noms.nom', nom)
        .eq('hotels.hotel', hotel)
        .like('date', `%/${month.toString().padStart(2, '0')}/%`)
        .order('date');

      if (error) throw error;

      const clientsData: ClientData[] = data?.map(item => ({
  id: item.id,
  horaires: item.horaires,
  date: item.date,
  nom: item.noms?.[0]?.nom,      // Correction ici
  hotel: item.hotels?.[0]?.hotel // Correction similaire si hotels est aussi un tableau
})) || [];

      setClients(clientsData);
    } catch (error: any) {
      Alert.alert('Erreur', 'Impossible de charger les clients');
    }
  };

  const loadAllHotels = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select(`
          hotels!inner(hotel)
        `)
        .like('date', `%/${month.toString().padStart(2, '0')}/%`);

      if (error) throw error;

      const hotelCounts = data?.reduce((acc: { [key: string]: number }, item) => {
  const hotelName = item.hotels?.[0]?.hotel; // Correction ici
  if (hotelName) {
    acc[hotelName] = (acc[hotelName] || 0) + 1;
  }
  return acc;
}, {}) || {};

const hotelSummaries: HotelSummary[] = Object.entries(hotelCounts).map(([hotel, count]) => ({
  hotel,
  count
}));

setHotels(hotelSummaries);
      setShowAll(true);
    } catch (error: any) {
      Alert.alert('Erreur', 'Impossible de charger tous les hôtels');
    }
  };

  const loadAllClients = async () => {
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
  hotel: item.hotels?.[0]?.hotel // Correction similaire pour hotels si c’est aussi un tableau
})) || [];

      setClients(clientsData);
    } catch (error: any) {
      Alert.alert('Erreur', 'Impossible de charger tous les clients');
    }
  };

  const calculateHours = (horaires: string): string => {
    const [debut, fin] = horaires.split(' - ');
    if (!debut || !fin) return '0h';

    const [debutH, debutM] = debut.split(':').map(Number);
    const [finH, finM] = fin.split(':').map(Number);

    const debutMinutes = debutH * 60 + debutM;
    const finMinutes = finH * 60 + finM;
    const diffMinutes = finMinutes - debutMinutes;

    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;

    return minutes > 0 ? `${hours}h${minutes}` : `${hours}h`;
  };

  const resetView = () => {
    setSelectedNom(null);
    setSelectedHotel(null);
    setSelectedClient(null);
    setHotels([]);
    setClients([]);
    setShowAll(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.monthTitle}>
          {MONTHS[parseInt(month as string)]} {new Date().getFullYear()}
        </Text>
        {(selectedNom || showAll) && (
          <TouchableOpacity style={styles.resetButton} onPress={resetView}>
            <Text style={styles.resetButtonText}>← Retour aux noms</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedClient ? (
          // Client details view
          <View style={styles.detailsCard}>
            <Text style={styles.detailsTitle}>Détails du client</Text>
            <View style={styles.detailRow}>
              <User size={16} color="#6B7280" />
              <Text style={styles.detailLabel}>Nom:</Text>
              <Text style={styles.detailValue}>{selectedClient.nom}</Text>
            </View>
            <View style={styles.detailRow}>
              <Building size={16} color="#6B7280" />
              <Text style={styles.detailLabel}>Hôtel:</Text>
              <Text style={styles.detailValue}>{selectedClient.hotel}</Text>
            </View>
            <View style={styles.detailRow}>
              <Clock size={16} color="#6B7280" />
              <Text style={styles.detailLabel}>Horaires:</Text>
              <Text style={styles.detailValue}>{selectedClient.horaires}</Text>
            </View>
            <View style={styles.detailRow}>
              <Calendar size={16} color="#6B7280" />
              <Text style={styles.detailLabel}>Date:</Text>
              <Text style={styles.detailValue}>{selectedClient.date}</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.backToListButton}
              onPress={() => setSelectedClient(null)}
            >
              <Text style={styles.backToListButtonText}>← Retour à la liste</Text>
            </TouchableOpacity>
          </View>
        ) : clients.length > 0 ? (
          // Clients list view
          <View>
            <Text style={styles.listTitle}>
              {selectedNom && selectedHotel 
                ? `${selectedNom} - ${selectedHotel}`
                : showAll 
                  ? 'Tous les clients'
                  : 'Clients'
              }
            </Text>
            {clients.map((client) => (
              <TouchableOpacity
                key={client.id}
                style={styles.clientCard}
                onPress={() => setSelectedClient(client)}
              >
                <View style={styles.clientInfo}>
                  <Text style={styles.clientName}>{client.nom}</Text>
                  <Text style={styles.clientHotel}>{client.hotel}</Text>
                </View>
                <View style={styles.clientMeta}>
                  <Text style={styles.clientHours}>{calculateHours(client.horaires)}</Text>
                  <Text style={styles.clientDate}>{client.date}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : hotels.length > 0 ? (
          // Hotels list view
          <View>
            <Text style={styles.listTitle}>
              {selectedNom ? `Hôtels pour ${selectedNom}` : 'Tous les hôtels'}
            </Text>
            {hotels.map((hotel, index) => (
              <TouchableOpacity
                key={index}
                style={styles.hotelCard}
                onPress={() => {
                  setSelectedHotel(hotel.hotel);
                  if (selectedNom) {
                    loadClientsForHotel(selectedNom, hotel.hotel);
                  } else {
                    loadAllClients();
                  }
                }}
              >
                <View style={styles.hotelInfo}>
                  <Building size={20} color="#3B82F6" />
                  <Text style={styles.hotelName}>{hotel.hotel}</Text>
                </View>
                <View style={styles.hotelBadge}>
                  <Text style={styles.hotelCount}>{hotel.count}</Text>
                </View>
              </TouchableOpacity>
            ))}
            
            {showAll && (
              <TouchableOpacity
                style={styles.allButton}
                onPress={loadAllClients}
              >
                <Users size={20} color="#8B5CF6" />
                <Text style={styles.allButtonText}>Tous</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          // Names list view
          <View>
            <Text style={styles.listTitle}>Noms disponibles</Text>
            {noms.map((nom, index) => (
              <TouchableOpacity
                key={index}
                style={styles.nomCard}
                onPress={() => {
                  setSelectedNom(nom);
                  loadHotelsForNom(nom);
                }}
              >
                <User size={20} color="#10B981" />
                <Text style={styles.nomName}>{nom}</Text>
              </TouchableOpacity>
            ))}
            
            <TouchableOpacity
              style={styles.allButton}
              onPress={loadAllHotels}
            >
              <Users size={20} color="#8B5CF6" />
              <Text style={styles.allButtonText}>Tous</Text>
            </TouchableOpacity>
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
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  monthTitle: {
    fontSize: 24,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    textAlign: 'center',
  },
  resetButton: {
    marginTop: 8,
    alignSelf: 'center',
  },
  resetButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#3B82F6',
  },
  content: {
    flex: 1,
    padding: 24,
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
  listTitle: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  nomCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  nomName: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#1F2937',
    marginLeft: 12,
  },
  hotelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  hotelInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  hotelName: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#1F2937',
    marginLeft: 12,
  },
  hotelBadge: {
    backgroundColor: '#EBF4FF',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  hotelCount: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#3B82F6',
  },
  clientCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  clientHotel: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  clientMeta: {
    alignItems: 'flex-end',
  },
  clientHours: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#3B82F6',
    marginBottom: 2,
  },
  clientDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  allButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  allButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  detailsTitle: {
    fontSize: 22,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    marginLeft: 8,
    marginRight: 8,
    minWidth: 70,
  },
  detailValue: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1F2937',
    flex: 1,
  },
  backToListButton: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
  },
  backToListButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
});