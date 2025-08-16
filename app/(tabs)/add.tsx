import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { UserPlus, FileText, Building } from 'lucide-react-native';

export default function AddScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ajouter</Text>
        <Text style={styles.subtitle}>Choisissez le type d&apos;ajout</Text>
      </View>

      <View style={styles.content}>
        <TouchableOpacity
          style={[styles.optionButton, styles.clientButton]}
          onPress={() => router.push('/add/client')}
        >
          <UserPlus size={32} color="#FFFFFF" />
          <Text style={styles.optionButtonText}>Ajouter Client</Text>
          <Text style={styles.optionButtonSubtext}>
            Nouveau rendez-vous client
          </Text>
        </TouchableOpacity>

        <View style={styles.bottomRow}>
          <TouchableOpacity
            style={[styles.optionButton, styles.nameButton]}
            onPress={() => router.push('/add/nom')}
          >
            <FileText size={28} color="#FFFFFF" />
            <Text style={styles.optionButtonTextSmall}>Ajouter Nom</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.optionButton, styles.hotelButton]}
            onPress={() => router.push('/add/hotel')}
          >
            <Building size={28} color="#FFFFFF" />
            <Text style={styles.optionButtonTextSmall}>Ajouter Hôtel</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    justifyContent: 'center',
  },
  optionButton: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    minHeight: 120,
  },
  clientButton: {
    backgroundColor: '#3B82F6',
    marginBottom: 24,
  },
  nameButton: {
    backgroundColor: '#10B981',
    flex: 1,
    marginRight: 8,
  },
  hotelButton: {
    backgroundColor: '#F59E0B',
    flex: 1,
    marginLeft: 8,
  },
  bottomRow: {
    flexDirection: 'row',
  },
  optionButtonText: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
    marginTop: 12,
  },
  optionButtonTextSmall: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
    marginTop: 8,
    textAlign: 'center',
  },
  optionButtonSubtext: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
    textAlign: 'center',
  },
});