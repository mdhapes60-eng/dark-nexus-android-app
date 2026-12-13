package com.aistudio.darknexusnayem;

import android.app.*;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;

public class CallForegroundService extends Service {
    public static final String ACTION_START = "com.aistudio.darknexusnayem.action.START_LIVE_SESSION";
    public static final String ACTION_STOP = "com.aistudio.darknexusnayem.action.STOP_LIVE_SESSION";
    private static final String CHANNEL_ID = "dark_nexus_live_session";
    private static final int NOTIFICATION_ID = 2401;
    public static volatile boolean isActive = false;

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public void onCreate() {
        super.onCreate();
        createChannel();
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID, "DARK NEXUS Live Session", NotificationManager.IMPORTANCE_LOW);
            channel.setDescription("চলমান লাইভ সেশন নিয়ন্ত্রণ");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }
    }

    private Notification buildNotification() {
        Intent stopIntent = new Intent(this, CallForegroundService.class);
        stopIntent.setAction(ACTION_STOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent stopPending = PendingIntent.getService(this, 2402, stopIntent, flags);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(this, CHANNEL_ID)
            : new Notification.Builder(this);
        return builder.setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentTitle("DARK NEXUS Live Session")
            .setContentText("সেশন চালু আছে · ভয়েস স্ট্রিম সংযোগ পরবর্তী ধাপে")
            .setOngoing(true)
            .addAction(android.R.drawable.ic_media_pause, "সেশন বন্ধ", stopPending)
            .build();
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            isActive = false;
            stopForeground(true);
            stopSelf();
            return START_NOT_STICKY;
        }
        try {
            Notification notification = buildNotification();
            if (Build.VERSION.SDK_INT >= 29) {
                startForeground(NOTIFICATION_ID, notification,
                    android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
            } else {
                startForeground(NOTIFICATION_ID, notification);
            }
            isActive = true;
            return START_STICKY;
        } catch (SecurityException | IllegalStateException e) {
            isActive = false;
            stopSelf();
            return START_NOT_STICKY;
        }
    }

    @Override public void onTaskRemoved(Intent rootIntent) {
        // Keep the user-started session service alive when the app task is swiped away.
        super.onTaskRemoved(rootIntent);
    }

    @Override public void onDestroy() {
        isActive = false;
        super.onDestroy();
    }
}