/* eslint-disable no-undef */
/**
 * Push service worker.
 *
 * Vite copies this to the site root, where a service worker MUST live to have
 * scope over the whole app. Configuration arrives through the registration
 * query string (see usePushRegistration) rather than being hardcoded here —
 * one source of truth for the Firebase config, and no secrets committed.
 */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const params = new URL(self.location).searchParams;
const config = {
  apiKey: params.get('apiKey'),
  authDomain: params.get('authDomain'),
  projectId: params.get('projectId'),
  storageBucket: params.get('storageBucket'),
  messagingSenderId: params.get('messagingSenderId'),
  appId: params.get('appId'),
};

if (config.apiKey && config.projectId && config.appId) {
  firebase.initializeApp(config);
  const messaging = firebase.messaging();

  // Background messages. The payload is already shaped by the backend as
  // { notification: { title, body } }, so there is nothing to rebuild.
  messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title ?? 'Nearby';
    const body = payload.notification?.body ?? '';
    self.registration.showNotification(title, {
      body,
      icon: '/favicon.png',
      data: payload.data ?? {},
    });
  });
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow('/'));
});
