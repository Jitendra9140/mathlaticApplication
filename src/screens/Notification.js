import React, { useEffect, useState } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { navigate } from '../navigation/navigationRef';
import notifee, { AndroidImportance } from '@notifee/react-native';
import InAppBanner from './InAppBanner';
import { API_BASE_URL } from '../utils/Config';

import { useTranslation } from 'react-i18next';

const Notification = () => {
  const { t } = useTranslation();
  const [inAppData, setInAppData] = useState(null);

  const requestUserPermission = async () => {
    try {
      if (Platform.OS === 'ios') {
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (enabled) {
          console.log('Authorization status:', authStatus);
          getToken();
        }
      } else {
        // Android permission handled in NotificationPermissionScreen
        getToken();
      }
    } catch (error) {
      console.log('Permission request error:', error);
    }
  };

  const getToken = async () => {
    try {
      let fcmToken = await AsyncStorage.getItem('fcmToken');
      if (!fcmToken) {
        fcmToken = await messaging().getToken();
        if (fcmToken) {
          await AsyncStorage.setItem('fcmToken', fcmToken);
          sendTokenToServer(fcmToken);
        }
      } else {
        sendTokenToServer(fcmToken);
      }
    } catch (error) {
      console.log('Get token error:', error);
    }
  };

  const sendTokenToServer = async token => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        const userId = user.id || user._id;
        if (userId) {
          await axios.post(`${API_BASE_URL}/api/auth/update-fcm-token`, {
            userId,
            fcmToken: token,
          });
        }
      }
    } catch (error) {
      console.log('Error updating FCM token:', error);
    }
  };

  // 🔔 FOREGROUND NOTIFICATION
  const showBanner = async remoteMessage => {
    const { notification, data } = remoteMessage;
    if (!notification) return;

    // ✅ IN-APP notification (ALL types)
    setInAppData({
      title: notification.title || t('notifications.notification'),
      body: notification.body || '',
      type: data?.type,
      data,
    });

    // ✅ EXISTING native notification (same as before)
    if (Platform.OS === 'android') {
      try {
        const channelId = await notifee.createChannel({
          id: 'default',
          name: 'Default Channel',
          importance: AndroidImportance.HIGH,
        });

        await notifee.displayNotification({
          title: notification.title,
          body: notification.body,
          android: {
            channelId,
            largeIcon: 'ic_largeicon',
            smallIcon: 'ic_notification',
            color: '#f094fb',
          },
        });
      } catch (err) {
        console.log('Notifee error:', err);
      }
    }
  };

  const handleNavigation = remoteMessage => {
    const type = remoteMessage?.data?.type;

    if (type === 'FRIEND_REQUEST' || type === 'ADD_FRIEND') {
      navigate('GameNotifications');
    } else {
      // ✅ Fallback for Admin / Other Notifications
      navigate('GameNotifications');
    }
  };

  useEffect(() => {
    requestUserPermission();

    const unsubscribeForeground = messaging().onMessage(showBanner);
    const unsubscribeBackground =
      messaging().onNotificationOpenedApp(handleNavigation);

    const unsubscribeToken = messaging().onTokenRefresh(token =>
      sendTokenToServer(token),
    );

    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
      unsubscribeToken();
    };
  }, []);

  return (
    <>
      {inAppData && (
        <InAppBanner
          title={inAppData.title}
          body={inAppData.body}
          onHide={() => setInAppData(null)}
        />
      )}
    </>
  );
};

export default Notification;
