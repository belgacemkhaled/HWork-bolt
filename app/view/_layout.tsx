import { Stack } from 'expo-router';

export default function ViewLayout() {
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
        name="nom" 
        options={{ 
          title: 'Affichage par nom',
          headerBackTitle: 'Retour',
        }} 
      />
      <Stack.Screen 
        name="planning" 
        options={{ 
          title: 'Planning mensuel',
          headerBackTitle: 'Retour',
        }} 
      />
    </Stack>
  );
}