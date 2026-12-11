package com.aistudio.darknexusnayem;
import android.accessibilityservice.AccessibilityService;import android.os.Build;import android.view.accessibility.*;
public class AssistantAccessibilityService extends AccessibilityService {
public static AssistantAccessibilityService instance;
@Override public void onServiceConnected(){instance=this;}
@Override public void onAccessibilityEvent(AccessibilityEvent e){}
@Override public void onInterrupt(){}
public void runGlobal(int c){if(c==9&&Build.VERSION.SDK_INT<28)return;performGlobalAction(c);}
}