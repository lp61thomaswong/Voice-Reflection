import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

import { RootStackParamList, MainTabParamList } from '../models/types';
import { HomeScreen } from '../screens/HomeScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { InputMethodScreen } from '../screens/InputMethodScreen';
import { VoiceRecordingScreen } from '../screens/VoiceRecordingScreen';
import { TranscriptionScreen } from '../screens/TranscriptionScreen';
import { DraftEditScreen } from '../screens/DraftEditScreen';
import { ConfirmScreen } from '../screens/ConfirmScreen';
import { ReflectionDetailScreen } from '../screens/ReflectionDetailScreen';
import { Colors, Typography } from '../constants/theme';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textTertiary,
        tabBarLabel: ({ color }) => (
          <Text style={{ fontSize: Typography.xs, color, fontWeight: Typography.medium }}>
            {route.name}
          </Text>
        ),
        tabBarIcon: ({ color, size }) => {
          const icon = route.name === 'Home' ? '🏠' : '📚';
          return <Text style={{ fontSize: size - 4 }}>{icon}</Text>;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: Colors.surface },
          headerTintColor: Colors.primary,
          headerTitleStyle: {
            fontSize: Typography.md,
            fontWeight: Typography.semibold,
            color: Colors.textPrimary,
          },
          cardStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="InputMethod"
          component={InputMethodScreen}
          options={{ title: 'New Reflection' }}
        />
        <Stack.Screen
          name="VoiceRecording"
          component={VoiceRecordingScreen}
          options={{ title: 'Voice Recording' }}
        />
        <Stack.Screen
          name="Transcription"
          component={TranscriptionScreen}
          options={{ title: 'Processing', headerLeft: () => null }}
        />
        <Stack.Screen
          name="DraftEdit"
          component={DraftEditScreen}
          options={{ title: 'Edit Draft' }}
        />
        <Stack.Screen
          name="Confirm"
          component={ConfirmScreen}
          options={{ title: 'Review Reflection' }}
        />
        <Stack.Screen
          name="ReflectionDetail"
          component={ReflectionDetailScreen}
          options={{ title: 'Reflection' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
