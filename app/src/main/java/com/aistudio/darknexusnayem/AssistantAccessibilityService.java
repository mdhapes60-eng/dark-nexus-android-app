package com.aistudio.darknexusnayem;

import android.accessibilityservice.AccessibilityService;
import android.os.Build;
import android.os.Bundle;
import android.graphics.Path;
import android.accessibilityservice.GestureDescription;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import org.json.JSONArray;
import org.json.JSONObject;

public class AssistantAccessibilityService extends AccessibilityService {
    public static AssistantAccessibilityService instance;
    @Override public void onServiceConnected() { instance = this; }
    @Override public void onAccessibilityEvent(AccessibilityEvent event) { /* No background collection. Read only on explicit request. */ }
    @Override public void onInterrupt() { }
    @Override public void onDestroy() { if (instance == this) instance = null; super.onDestroy(); }

    public void runGlobal(int action) {
        if (action == 9 && Build.VERSION.SDK_INT < 28) return;
        performGlobalAction(action);
    }

    // Snapshot is created only when the user explicitly asks through the app.
    public synchronized String getScreenSnapshot() {
        try {
            AccessibilityNodeInfo root = getRootInActiveWindow();
            JSONObject result = new JSONObject();
            result.put("available", root != null);
            JSONArray nodes = new JSONArray();
            if (root != null) {
                int[] count = new int[]{0};
                collect(root, nodes, count, 0);
                root.recycle();
            }
            result.put("targets", nodes);
            result.put("count", nodes.length());
            return result.toString();
        } catch (Exception e) {
            return "{\"available\":false,\"targets\":[],\"error\":\"snapshot_failed\"}";
        }
    }

    private void collect(AccessibilityNodeInfo node, JSONArray out, int[] count, int depth) {
        if (node == null || depth > 18 || count[0] >= 100) return;
        CharSequence text = node.getText();
        CharSequence desc = node.getContentDescription();
        boolean clickable = node.isClickable() && node.isEnabled();
        if (clickable || node.isScrollable() || node.isEditable() || (text != null && text.length() > 0) || (desc != null && desc.length() > 0)) {
            JSONObject item = new JSONObject();
            try {
                item.put("index", count[0]++);
                item.put("text", text == null ? "" : text.toString());
                item.put("description", desc == null ? "" : desc.toString());
                item.put("clickable", clickable);
                item.put("scrollable", node.isScrollable());
                item.put("editable", node.isEditable());
                item.put("className", node.getClassName() == null ? "" : node.getClassName().toString());
                android.graphics.Rect bounds = new android.graphics.Rect();
                node.getBoundsInScreen(bounds);
                item.put("bounds", bounds.flattenToString());
                out.put(item);
            } catch (Exception ignored) { }
        }
        for (int i = 0; i < node.getChildCount() && count[0] < 100; i++) {
            AccessibilityNodeInfo child = node.getChild(i);
            if (child != null) {
                collect(child, out, count, depth + 1);
                child.recycle();
            }
        }
    }

    public synchronized boolean setTextTarget(int targetIndex,String value){if(targetIndex<0||targetIndex>=100)return false;AccessibilityNodeInfo root=getRootInActiveWindow();if(root==null)return false;try{AccessibilityNodeInfo target=findNode(root,new int[]{0},targetIndex,0);if(target==null)return false;try{if(!target.isEditable()||!target.isEnabled())return false;Bundle args=new Bundle();args.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE,value==null?"":value);return target.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT,args);}finally{target.recycle();}}finally{root.recycle();}}
    public synchronized boolean scrollTarget(int targetIndex,boolean forward){if(targetIndex<0||targetIndex>=100)return false;AccessibilityNodeInfo root=getRootInActiveWindow();if(root==null)return false;try{AccessibilityNodeInfo target=findNode(root,new int[]{0},targetIndex,0);if(target==null)return false;try{return target.isScrollable()&&target.performAction(forward?AccessibilityNodeInfo.ACTION_SCROLL_FORWARD:AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD);}finally{target.recycle();}}finally{root.recycle();}}
    private AccessibilityNodeInfo findNode(AccessibilityNodeInfo node,int[] index,int wanted,int depth){if(node==null||depth>18||index[0]>=100)return null;boolean hasContent=(node.getText()!=null&&node.getText().length()>0)||(node.getContentDescription()!=null&&node.getContentDescription().length()>0);if((node.isClickable()&&node.isEnabled())||hasContent){int current=index[0]++;if(current==wanted)return AccessibilityNodeInfo.obtain(node);}for(int i=0;i<node.getChildCount()&&index[0]<100;i++){AccessibilityNodeInfo child=node.getChild(i);if(child!=null){AccessibilityNodeInfo found=findNode(child,index,wanted,depth+1);child.recycle();if(found!=null)return found;}}return null;}
    public boolean tapAt(float x,float y){if(x<0||y<0)return false;Path path=new Path();path.moveTo(x,y);GestureDescription g=new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(path,0,90)).build();return dispatchGesture(g,null,null);}
    public boolean swipe(float x1,float y1,float x2,float y2,long duration){if(x1<0||y1<0||x2<0||y2<0)return false;Path path=new Path();path.moveTo(x1,y1);path.lineTo(x2,y2);GestureDescription g=new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(path,0,Math.max(120,Math.min(1200,duration)))).build();return dispatchGesture(g,null,null);}
    // Click only a currently visible, enabled, explicitly indexed clickable node.
    public synchronized boolean clickScreenTarget(int targetIndex) {
        if (targetIndex < 0 || targetIndex >= 100) return false;
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root == null) return false;
        try {
            AccessibilityNodeInfo target = findClickable(root, new int[]{0}, targetIndex, 0);
            if (target == null) return false;
            try { return target.isEnabled() && target.isClickable() &&
                    target.performAction(AccessibilityNodeInfo.ACTION_CLICK); }
            finally { target.recycle(); }
        } finally { root.recycle(); }
    }

    private AccessibilityNodeInfo findClickable(AccessibilityNodeInfo node, int[] index, int wanted, int depth) {
        if (node == null || depth > 18 || index[0] >= 100) return null;
        boolean hasContent = (node.getText() != null && node.getText().length() > 0) ||
                (node.getContentDescription() != null && node.getContentDescription().length() > 0);
        if ((node.isClickable() && node.isEnabled()) || node.isScrollable() || node.isEditable() || hasContent) {
            int current = index[0]++;
            if (current == wanted && node.isClickable() && node.isEnabled()) return AccessibilityNodeInfo.obtain(node);
        }
        for (int i = 0; i < node.getChildCount() && index[0] < 100; i++) {
            AccessibilityNodeInfo child = node.getChild(i);
            if (child != null) {
                AccessibilityNodeInfo found = findClickable(child, index, wanted, depth + 1);
                child.recycle();
                if (found != null) return found;
            }
        }
        return null;
    }
}
