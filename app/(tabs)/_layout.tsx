import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

import { palette } from '../../components/communityUi';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.green,
        tabBarInactiveTintColor: '#98A29B',
        tabBarStyle: {
          height: 67,
          paddingTop: 7,
          paddingBottom: 8,
          borderTopColor: '#E8EBE4',
          backgroundColor: '#FFFFFF',
          elevation: 8,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={typeof color === 'string' ? color : palette.green} />,
        }}
      />
      <Tabs.Screen
        name="registrations"
        options={{
          title: 'Meals',
          tabBarIcon: ({ color, size }) => <Ionicons name="clipboard-outline" size={size} color={typeof color === 'string' ? color : palette.green} />,
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          title: 'Attendance',
          tabBarIcon: ({ color, size }) => <Ionicons name="checkmark-done-outline" size={size} color={typeof color === 'string' ? color : palette.green} />,
        }}
      />
      <Tabs.Screen
        name="kitchen"
        options={{
          title: 'Kitchen',
          tabBarIcon: ({ color, size }) => <Ionicons name="restaurant-outline" size={size} color={typeof color === 'string' ? color : palette.green} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={typeof color === 'string' ? color : palette.green} />,
        }}
      />
    </Tabs>
  );
}
