package com.aistudio.darknexusnayem;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
public class NexusNotificationListener extends NotificationListenerService {
@Override public void onNotificationPosted(StatusBarNotification sbn){if(!MainActivity.readNotifsEnabled||sbn==null||sbn.getPackageName().equals(getPackageName()))return;Bundle ex=sbn.getNotification().extras;if(ex==null)return;CharSequence t=ex.getCharSequence("android.title"),tx=ex.getCharSequence("android.text");String ti=t!=null?t.toString():"",bd=tx!=null?tx.toString():"";if(ti.isEmpty()&&bd.isEmpty())return;if(MainActivity.activeInstance!=null)MainActivity.activeInstance.speakNotification("নতুন নোটিফিকেশন: "+ti+"। "+bd);}
}