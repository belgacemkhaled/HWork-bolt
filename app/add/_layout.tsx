import { Stack } from 'expo-router';

export default function AddLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontFamily: 'Inter-SemiBold',
          fontSize: 18,
          color: '#1F2937',
        },
        headerTintColor: '#3B82F6',
      }}
    >
      <Stack.Screen 
        name="client" 
        options={{ 
          title: 'Ajouter Client',
          headerBackTitle: 'Retour',
        }} 
      />
      <Stack.Screen 
        name="nom" 
        options={{ 
          title: 'Ajouter Nom',
          headerBackTitle: 'Retour',
        }} 
      />
      <Stack.Screen 
        name="hotel" 
        options={{ 
          title: 'Ajouter Hôtel',
          headerBackTitle: 'Retour',
        }} 
      />
    </Stack>
  );
}