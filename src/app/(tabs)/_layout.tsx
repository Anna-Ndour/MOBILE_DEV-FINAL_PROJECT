import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

import { CooksyColors } from '@/constants/cooksyTheme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: CooksyColors.primary,
        tabBarInactiveTintColor: CooksyColors.textMuted,
        tabBarStyle: {
          backgroundColor: CooksyColors.surface,
          borderTopColor: CooksyColors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={focused ? CooksyColors.primary : CooksyColors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="ingredients"
        options={{
          title: 'Pantry',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'nutrition' : 'nutrition-outline'}
              size={size}
              color={focused ? CooksyColors.primary : CooksyColors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="recipes"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'restaurant' : 'restaurant-outline'}
              size={size}
              color={focused ? CooksyColors.primary : CooksyColors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="planner"
        options={{
          title: 'Planner',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'calendar' : 'calendar-outline'}
              size={size}
              color={focused ? CooksyColors.primary : CooksyColors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="shopping"
        options={{
          title: 'Shopping',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'cart' : 'cart-outline'}
              size={size}
              color={focused ? CooksyColors.primary : CooksyColors.textMuted}
            />
          ),
        }}
      />
    </Tabs>
  );
}
