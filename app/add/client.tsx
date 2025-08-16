import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert, ScrollView, KeyboardAvoidingView, Platform, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Save, Calendar, Clock, User, Building } from 'lucide-react-native';
import { Picker } from '@react-native-picker/picker';


interface Nom {
  id: string;
  nom: string;
}

interface Hotel {
  id: string;
  hotel: string;
}

export default function AddClientScreen() {
  const [selectedNomId, setSelectedNomId] = useState('');
  const [selectedHotelId, setSelectedHotelId] = useState('');
  const [date, setDate] = useState('');
  const [horaireDebut, setHoraireDebut] = useState('');
  const [horaireFin, setHoraireFin] = useState('');
  const [noms, setNoms] = useState<Nom[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [nomsResponse, hotelsResponse] = await Promise.all([
        supabase.from('noms').select('*').order('nom'),
        supabase.from('hotels').select('*').order('hotel'),
      ]);

      if (nomsResponse.error) throw nomsResponse.error;
      if (hotelsResponse.error) throw hotelsResponse.error;

      setNoms(nomsResponse.data || []);
      setHotels(hotelsResponse.data || []);
    } catch (error: any) {
      Alert.alert('Erreur', 'Impossible de charger les données');
    }
  };

  const handleSave = async () => {
    if (!selectedNomId || !selectedHotelId || !date || !horaireDebut || !horaireFin) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    // Validate date format (dd/mm/yyyy)
    const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!dateRegex.test(date)) {
      Alert.alert('Erreur', 'Format de date invalide (utilisez jj/mm/aaaa)');
      return;
    }

    // Validate time format (HH:MM)
    const timeRegex = /^\d{2}:\d{2}$/;
    if (!timeRegex.test(horaireDebut) || !timeRegex.test(horaireFin)) {
      Alert.alert('Erreur', 'Format d&apos;heure invalide (utilisez HH:MM)');
      return;
    }

    const horaires = `${horaireDebut} - ${horaireFin}`;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('clients')
        .insert({
          nom_id: selectedNomId,
          hotel_id: selectedHotelId,
          horaires,
          date,
          created_by: user!.id,
        });

      if (error) throw error;

      Alert.alert(
        'Succès',
        'Le client a été ajouté avec succès',
        [{ text: 'OK', onPress: () => router.back() }]
      );

      // Reset form
      setSelectedNomId('');
      setSelectedHotelId('');
      setDate('');
      setHoraireDebut('');
      setHoraireFin('');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.form}>
              <Text style={styles.formTitle}>Nouveau client</Text>
              <Text style={styles.formSubtitle}>
                Planifiez un nouveau rendez-vous client
              </Text>

              <View style={styles.inputContainer}>
                <View style={styles.labelRow}>
                  <User size={16} color="#6B7280" />
                  <Text style={styles.label}>Nom du client *</Text>
                </View>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={selectedNomId}
                    onValueChange={setSelectedNomId}
                    style={styles.picker}
                  >
                    <Picker.Item label="Sélectionnez un nom" value="" />
                    {noms.map((nom) => (
                      <Picker.Item key={nom.id} label={nom.nom} value={nom.id} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.labelRow}>
                  <Building size={16} color="#6B7280" />
                  <Text style={styles.label}>Hôtel *</Text>
                </View>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={selectedHotelId}
                    onValueChange={setSelectedHotelId}
                    style={styles.picker}
                  >
                    <Picker.Item label="Sélectionnez un hôtel" value="" />
                    {hotels.map((hotel) => (
                      <Picker.Item key={hotel.id} label={hotel.hotel} value={hotel.id} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.labelRow}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.label}>Date (jj/mm/aaaa) *</Text>
                </View>
                <TextInput
                  style={styles.input}
                  value={date}
                  onChangeText={setDate}
                  placeholder="01/01/2025"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.timeRow}>
                <View style={styles.timeInputContainer}>
                  <View style={styles.labelRow}>
                    <Clock size={16} color="#6B7280" />
                    <Text style={styles.label}>Début *</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    value={horaireDebut}
                    onChangeText={setHoraireDebut}
                    placeholder="09:00"
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.timeInputContainer}>
                  <View style={styles.labelRow}>
                    <Clock size={16} color="#6B7280" />
                    <Text style={styles.label}>Fin *</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    value={horaireFin}
                    onChangeText={setHoraireFin}
                    placeholder="17:00"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={loading}
              >
                <Save size={20} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                  {loading ? 'Enregistrement...' : 'Enregistrer le client'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  formTitle: {
    fontSize: 24,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 20,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#374151',
    marginLeft: 6,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    backgroundColor: '#FFFFFF',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  picker: {
    height: 48,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  timeInputContainer: {
    flex: 1,
  },
  saveButton: {
    backgroundColor: '#3B82F6',
    height: 48,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
});