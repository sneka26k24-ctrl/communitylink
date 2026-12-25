import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { createDemoData } from './communityLogic';
import { AttendanceRecord, CommunityData, Ingredient, Registration, UserProfile } from './communityTypes';

const STORAGE_KEY = '@communitylink/data-v1';

type StoreContextValue = {
  data: CommunityData | null;
  ready: boolean;
  errorMessage: string | null;
  clearError: () => void;
  retryLoad: () => void;
  saveRegistration: (registration: Registration) => Promise<boolean>;
  deleteRegistration: (id: string) => Promise<boolean>;
  saveAttendance: (record: AttendanceRecord) => Promise<boolean>;
  saveProfile: (profile: UserProfile) => Promise<boolean>;
  saveIngredients: (ingredients: Ingredient[]) => Promise<boolean>;
  clearDemoData: () => Promise<boolean>;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : 'Local storage could not be accessed.';
}

export function CommunityStoreProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<CommunityData | null>(null);
  const dataRef = useRef<CommunityData | null>(null);
  const [ready, setReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadVersion, setLoadVersion] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        const loadedData: CommunityData = saved ? JSON.parse(saved) as CommunityData : createDemoData();
        if (!saved) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(loadedData));
        if (active) {
          dataRef.current = loadedData;
          setData(loadedData);
          setErrorMessage(null);
        }
      } catch (error) {
        if (active) setErrorMessage(`Could not load saved CommunityLink data: ${messageFromError(error)}`);
      } finally {
        if (active) setReady(true);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [loadVersion]);

  const persist = async (update: (current: CommunityData) => CommunityData) => {
    const current = dataRef.current;
    if (!current) return false;
    const next = update(current);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      dataRef.current = next;
      setData(next);
      setErrorMessage(null);
      return true;
    } catch (error) {
      setErrorMessage(`Could not save your changes: ${messageFromError(error)}`);
      return false;
    }
  };

  const value = useMemo<StoreContextValue>(() => ({
    data,
    ready,
    errorMessage,
    clearError: () => setErrorMessage(null),
    retryLoad: () => {
      setReady(false);
      setLoadVersion((version) => version + 1);
    },
    saveRegistration: async (registration) => {
      const duplicate = dataRef.current?.registrations.some(
        (item) =>
          item.id !== registration.id &&
          item.date === registration.date &&
          item.mealType === registration.mealType &&
          item.phone.replace(/\D/g, '') === registration.phone.replace(/\D/g, ''),
      );
      if (duplicate) {
        setErrorMessage('This phone number is already registered for that meal and date.');
        return false;
      }
      return persist((current) => {
        const previous = current.registrations.find((item) => item.id === registration.id);
        const attendance = current.attendance.flatMap((record) => {
          if (record.registrationId !== registration.id) return [record];
          if (!previous || previous.date !== registration.date || previous.mealType !== registration.mealType) {
            return [];
          }
          return [{
            ...record,
            registeredCount: registration.people,
            attendedCount: Math.min(record.attendedCount, registration.people),
          }];
        });
        return {
          ...current,
          registrations: [
            ...current.registrations.filter((item) => item.id !== registration.id),
            registration,
          ].sort((first, second) => first.date.localeCompare(second.date)),
          attendance,
        };
      });
    },
    deleteRegistration: (id) =>
      persist((current) => ({
        ...current,
        registrations: current.registrations.filter((item) => item.id !== id),
        attendance: current.attendance.filter((item) => item.registrationId !== id),
      })),
    saveAttendance: (record) =>
      persist((current) => ({
        ...current,
        attendance: [
          ...current.attendance.filter((item) => item.registrationId !== record.registrationId),
          record,
        ],
      })),
    saveProfile: (profile) => persist((current) => ({ ...current, profile })),
    saveIngredients: (ingredients) => persist((current) => ({ ...current, ingredients })),
    clearDemoData: () =>
      persist((current) => ({ ...current, registrations: [], events: [], attendance: [] })),
  }), [data, ready, errorMessage]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useCommunityStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useCommunityStore must be used inside CommunityStoreProvider.');
  return context;
}
