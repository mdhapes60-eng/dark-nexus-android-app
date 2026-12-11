package com.aistudio.darknexusnayem;
import android.app.*;import android.content.Intent;import android.os.*;
public class CallForegroundService extends Service {
@Override public IBinder onBind(Intent i){return null;}
@Override public int onStartCommand(Intent i,int f,int s){if(Build.VERSION.SDK_INT>=26){NotificationChannel ch=new NotificationChannel("maya_call","Live Call",NotificationManager.IMPORTANCE_LOW);((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);startForeground(1001,new Notification.Builder(this,"maya_call").setContentTitle("লাইভ কল চলছে").setContentText("ব্যাকগ্রাউন্ডে শুনছে...").setSmallIcon(android.R.drawable.ic_btn_speak_now).build());}return START_STICKY;}
}