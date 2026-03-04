import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider, useSelector } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store/store';
import AuthStack from './src/navigation/AuthStack';
import MainTabs from './src/navigation/MainTabs';
import FlashMessageComponent from 'react-native-flash-message';
import * as Notifications from 'expo-notifications';

const FlashMessage = FlashMessageComponent as any;


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const RootNavigator = () => {
  const user = useSelector((state: any) => state.auth.user);
  return user ? <MainTabs /> : <AuthStack />;
};

export default function App() {

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
     
    });

    return () => subscription.remove();
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <NavigationContainer>
          <RootNavigator />
          <FlashMessage position="top" />
        </NavigationContainer>
      </SafeAreaProvider>
    </Provider>
  );
}