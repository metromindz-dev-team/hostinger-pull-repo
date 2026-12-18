
importScripts(
    "https://www.gstatic.com/firebasejs/13.5.0/firebase-app-compat.js"
);
importScripts(
    "https://www.gstatic.com/firebasejs/13.5.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
    apiKey: "AIzaSyBCytt85fMGyI_4XnSnFB4obqQXWQICGYI",
    authDomain: "genmindz-workspace.firebaseapp.com",
    projectId: "genmindz-workspace",
    storageBucket: "genmindz-workspace.firebasestorage.app",
    messagingSenderId: "446934432041",
    appId: "1:446934432041:web:29cd9a669c22e5f0991f38",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log("[FCM SW] Background message received:", payload);

    // Avoid displaying a duplicate notification when
    // FCM has already displayed the notification payload.
    if (!payload.notification) {
        const title = payload.data?.title || "New Notification";
        const icon = payload.data?.icon || "/favicon.ico";

        self.registration.showNotification(title, {
            body: payload.data?.body || "You have a new notification.",
            icon,
            data: {
                url: payload.data?.url || "/",
            },
        });
    }
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const rawUrl = event.notification?.data?.url;
    const targetUrl = typeof rawUrl === "string" && rawUrl.startsWith("/") ? rawUrl : "/";

    event.waitUntil(
        clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if ("focus" in client) {
                    if ("navigate" in client && targetUrl) {
                        client.navigate(targetUrl).catch(() => {});
                    }
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
        })
    );
});
