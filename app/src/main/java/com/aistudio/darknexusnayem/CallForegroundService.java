package com.aistudio.darknexusnayem;

import android.app.*;
import android.content.*;
import android.media.*;
import android.media.audiofx.AcousticEchoCanceler;
import android.media.audiofx.NoiseSuppressor;
import android.os.*;
import android.util.Base64;
import okhttp3.*;
import org.json.*;
import java.net.URLEncoder;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.LinkedBlockingQueue;

public class CallForegroundService extends Service {
    public static final String ACTION_START="com.aistudio.darknexusnayem.action.START_LIVE_SESSION";
    public static final String ACTION_STOP="com.aistudio.darknexusnayem.action.STOP_LIVE_SESSION";
    public static final String EXTRA_API_KEY="live_api_key", EXTRA_SYSTEM="live_system_prompt", EXTRA_MODEL="live_model", EXTRA_PROVIDER="live_provider", EXTRA_FALLBACK_KEY="live_fallback_key";
    private static final String CHANNEL_ID="dark_nexus_live_session";
    private static final int NOTIFICATION_ID=2401;
    public static volatile boolean isActive=false;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private OkHttpClient client; private WebSocket socket;
    private AudioRecord recorder; private AudioTrack player;
    private AcousticEchoCanceler echoCanceler; private NoiseSuppressor noiseSuppressor;
    private Thread micThread, playbackThread; private LinkedBlockingQueue<byte[]> playbackQueue; private volatile boolean running=false, setupReady=false,lastStatusError=false;
    private String apiKey="",fallbackKey="",systemPrompt="",model="gemini-3.8-live",provider="gemini"; private int inputSampleRate=16000;
    private int reconnectAttempts=0; private volatile boolean renewOnClose=false,openAiSessionCreated=false; private final java.util.concurrent.atomic.AtomicBoolean audioErrorReported=new java.util.concurrent.atomic.AtomicBoolean(false);
    private AudioManager audioManager; private int oldAudioMode=AudioManager.MODE_NORMAL;
    private boolean oldSpeaker=false;

    @Override public IBinder onBind(Intent intent){return null;}
    @Override public void onCreate(){super.onCreate();createChannel();audioManager=(AudioManager)getSystemService(AUDIO_SERVICE);}
    private void createChannel(){if(Build.VERSION.SDK_INT>=26){NotificationChannel c=new NotificationChannel(CHANNEL_ID,"DARK NEXUS Live Call",NotificationManager.IMPORTANCE_LOW);c.setDescription("দ্বিমুখী AI লাইভ কল নিয়ন্ত্রণ");NotificationManager m=getSystemService(NotificationManager.class);if(m!=null)m.createNotificationChannel(c);}}
    private Notification buildNotification(String detail){
        Intent stop=new Intent(this,CallForegroundService.class);stop.setAction(ACTION_STOP);
        int flags=PendingIntent.FLAG_UPDATE_CURRENT;if(Build.VERSION.SDK_INT>=23)flags|=PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi=PendingIntent.getService(this,2402,stop,flags);
        Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL_ID):new Notification.Builder(this);
        return b.setSmallIcon(android.R.drawable.ic_btn_speak_now).setContentTitle("DARK NEXUS · Real Live Call").setContentText(detail).setOngoing(true).addAction(android.R.drawable.ic_media_pause,"কল বন্ধ",pi).build();
    }
    private void notifyStatus(String state,String message){
        if("error".equals(state))lastStatusError=true;else if("connecting".equals(state)||"connected".equals(state)||"reconnecting".equals(state))lastStatusError=false;
        Intent i=new Intent("com.aistudio.darknexusnayem.LIVE_CALL_STATUS");i.setPackage(getPackageName());i.putExtra("state",state);i.putExtra("message",message);sendBroadcast(i);MainActivity.notifyLiveCallStatus(state,message);
        if(isActive){NotificationManager nm=getSystemService(NotificationManager.class);if(nm!=null)nm.notify(NOTIFICATION_ID,buildNotification(message));}
    }
    @Override public int onStartCommand(Intent intent,int flags,int startId){
        if(intent!=null&&ACTION_STOP.equals(intent.getAction())){stopCall();stopSelf();return START_NOT_STICKY;}
        if(intent!=null){apiKey=intent.getStringExtra(EXTRA_API_KEY);systemPrompt=intent.getStringExtra(EXTRA_SYSTEM);String m=intent.getStringExtra(EXTRA_MODEL);if(m!=null&&!m.trim().isEmpty())model=m.trim();String p=intent.getStringExtra(EXTRA_PROVIDER);if(p!=null)provider=p;fallbackKey=intent.getStringExtra(EXTRA_FALLBACK_KEY);if(fallbackKey==null)fallbackKey="";}
        if(apiKey==null||apiKey.trim().isEmpty()){notifyStatus("error",(provider.equals("openrouter")?"OpenRouter":provider.equals("openai")?"OpenAI":"Gemini")+" API Key পাওয়া যায়নি");stopSelf();return START_NOT_STICKY;}
        if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)!=android.content.pm.PackageManager.PERMISSION_GRANTED){notifyStatus("error","মাইক্রোফোন অনুমতি প্রয়োজন");stopSelf();return START_NOT_STICKY;}
        try{if("groq".equals(provider)){startForeground(NOTIFICATION_ID,buildNotification("Groq + Android Bengali Voice চলছে…"));isActive=true;running=true;setupReady=true;notifyStatus("connected","🟢 Groq Voice প্রস্তুত · Android Speech Recognition ও TTS সক্রিয়");return START_STICKY;}startForeground(NOTIFICATION_ID,buildNotification(provider.equals("openrouter")?"OpenRouter Realtime-এ সংযোগ হচ্ছে…":provider.equals("openai")?"OpenAI Realtime-এ সংযোগ হচ্ছে…":"Gemini Live-এ সংযোগ হচ্ছে…"));isActive=true;openAiSessionCreated=false;audioErrorReported.set(false);notifyStatus("connecting",provider.equals("openrouter")?"OpenRouter Realtime-এ সংযোগ হচ্ছে…":provider.equals("openai")?"OpenAI Realtime-এ সংযোগ হচ্ছে…":"Gemini Live-এ সংযোগ হচ্ছে…");running=true;connectLive();return START_NOT_STICKY;}
        catch(SecurityException|IllegalStateException e){notifyStatus("error","Foreground microphone চালু করা যায়নি: "+e.getMessage());stopCall();return START_NOT_STICKY;}
    }
    private void connectLive(){
        try{
            if(client==null)client=new OkHttpClient.Builder().readTimeout(0,TimeUnit.MILLISECONDS).pingInterval(20,TimeUnit.SECONDS).build();
            boolean openAiCompatible=provider.equals("openai")||provider.equals("openrouter");
            String url=provider.equals("openrouter")?"wss://openrouter.ai/api/alpha/realtime?model="+URLEncoder.encode(model,"UTF-8"):provider.equals("openai")?"wss://api.openai.com/v1/realtime?model="+URLEncoder.encode(model,"UTF-8"):"wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent";
            Request.Builder request=new Request.Builder().url(url);if(openAiCompatible)request.addHeader("Authorization","Bearer "+apiKey);else request.addHeader("x-goog-api-key",apiKey);if(provider.equals("openrouter")){request.addHeader("HTTP-Referer","https://dark-nexus-ai.app");request.addHeader("X-Title","DARK NEXUS AI");}
            socket=client.newWebSocket(request.build(),new WebSocketListener(){
                @Override public void onOpen(WebSocket ws,Response response){handler.postDelayed(()->{if(running&&!setupReady&&socket==ws){String timeoutMessage=(provider.equals("openrouter")?"OpenRouter Realtime":provider.equals("openai")?"OpenAI Realtime":"Gemini Live")+" setup timeout: ২০ সেকেন্ডে সার্ভারের setup confirmation আসেনি";if(!switchToFallback(timeoutMessage)){notifyStatus("error",timeoutMessage+" · মডেল, API access, billing ও network পরীক্ষা করুন");stopCall();}}},20000);try{
                    if(openAiCompatible){inputSampleRate=24000;notifyStatus("connecting",(provider.equals("openrouter")?"OpenRouter":"OpenAI")+" WebSocket connected; session.created অপেক্ষা করছি…");}else{inputSampleRate=16000;JSONObject cfg=new JSONObject().put("model","models/"+model).put("generationConfig",new JSONObject().put("responseModalities",new JSONArray().put("AUDIO"))).put("inputAudioTranscription",new JSONObject()).put("outputAudioTranscription",new JSONObject()).put("systemInstruction",new JSONObject().put("parts",new JSONArray().put(new JSONObject().put("text",systemPrompt==null||systemPrompt.isEmpty()?"You are DARK NEXUS AI. Speak naturally in Bengali.":systemPrompt))));if(!ws.send(new JSONObject().put("setup",cfg).toString()))throw new IllegalStateException("Gemini setup পাঠানো যায়নি");}
                }catch(Exception e){notifyStatus("error","Live setup তৈরি করা যায়নি");}}
                @Override public void onMessage(WebSocket ws,String text){if(ws!=socket)return;handleServerMessage(text);}
                @Override public void onFailure(WebSocket ws,Throwable t,Response response){if(ws!=socket)return;setupReady=false;stopAudioPipelines();int code=response==null?-1:response.code();String detail=response==null?"":(" HTTP "+code+(response.message()==null?"":" "+response.message()));if(response!=null&&(code==400||code==401||code==403||code==404||code==429)){if(!switchToFallback("HTTP "+code)){String body="";try{if(response.body()!=null)body=response.peekBody(4096).string();}catch(Exception ignored){}notifyStatus("error",(provider.equals("openrouter")?"OpenRouter Realtime":provider.equals("openai")?"OpenAI Realtime":"Gemini Live")+" rejected connection:"+detail+(body.isEmpty()?"":" · "+body));stopCall();}return;}if(running&&reconnectAttempts<3){reconnectAttempts++;notifyStatus("reconnecting",(provider.equals("openrouter")?"OpenRouter":provider.equals("openai")?"OpenAI":"Gemini")+" network failure "+(t.getMessage()==null?"":t.getMessage())+"; retry "+reconnectAttempts+"/3");handler.postDelayed(()->{if(running)connectLive();},Math.min(8000,1000L<<reconnectAttempts));}else if(running){notifyStatus("error",(provider.equals("openrouter")?"OpenRouter":provider.equals("openai")?"OpenAI":"Gemini")+" WebSocket failure"+detail+": "+(t.getMessage()==null?"network/API error":t.getMessage()));stopCall();}}
                @Override public void onClosed(WebSocket ws,int code,String reason){if(ws!=socket)return;setupReady=false;stopAudioPipelines();boolean renew=renewOnClose;renewOnClose=false;String closeDetail=reason==null?"":reason;String closeLower=closeDetail.toLowerCase(java.util.Locale.ROOT);if(code==1013&&(closeLower.contains("insufficient_quota")||closeLower.contains("credit_balance_exhausted"))){String quotaMessage=(provider.equals("openrouter")?"OpenRouter Realtime":provider.equals("openai")?"OpenAI Realtime":"Gemini Live")+" quota/credit শেষ: "+closeDetail;if(!switchToFallback(quotaMessage)){notifyStatus("error",quotaMessage+" · API billing/quota ঠিক করে আবার চেষ্টা করুন");stopCall();}return;}if(running&&(code!=1000||renew)&&reconnectAttempts<3){reconnectAttempts++;notifyStatus("reconnecting",(provider.equals("openrouter")?"OpenRouter":provider.equals("openai")?"OpenAI":"Gemini")+" socket closed "+code+" "+reason+"; reconnecting");handler.postDelayed(()->{if(running)connectLive();},1500L*reconnectAttempts);}else if(running&&code!=1000){if(!switchToFallback("WebSocket close "+code+" "+reason)){notifyStatus("error",(provider.equals("openrouter")?"OpenRouter":provider.equals("openai")?"OpenAI":"Gemini")+" connection closed · code "+code+" · "+reason);stopCall();}}}
            });
        }catch(Exception e){notifyStatus("error","WebSocket শুরু করা যায়নি: "+e.getMessage());stopCall();}
    }
    private void handleServerMessage(String raw){try{
        JSONObject msg=new JSONObject(raw);if(provider.equals("openai")||provider.equals("openrouter")){handleOpenAiMessage(msg);return;}
        if(msg.has("error")){JSONObject er=msg.optJSONObject("error");String message=er==null?"অজানা API ত্রুটি":er.optString("message","API ত্রুটি");if(!switchToFallback(message)){notifyStatus("error","Gemini Live API: "+message);stopCall();}return;}
        if(msg.has("setupComplete")){setupReady=true;reconnectAttempts=0;startAudioPipelines();notifyStatus("connected","🟢 Gemini Live সংযুক্ত · কথা বলুন");socket.send(new JSONObject().put("realtimeInput",new JSONObject().put("text","বাংলায় স্বাভাবিকভাবে আমাকে অভিবাদন জানাও।")).toString());return;}
        if(msg.has("goAway")){renewOnClose=true;notifyStatus("reconnecting","সার্ভার সেশন শেষ করতে যাচ্ছে; পুনরায় সংযোগ হবে");WebSocket w=socket;if(w!=null)w.close(1000,"Renew Live session");return;}
        JSONObject sc=msg.optJSONObject("serverContent");if(sc==null)return;
        if(sc.optBoolean("interrupted",false)){if(playbackQueue!=null)playbackQueue.clear();if(player!=null){player.pause();player.flush();player.play();}}
        JSONObject turn=sc.optJSONObject("modelTurn");if(turn!=null){JSONArray parts=turn.optJSONArray("parts");if(parts!=null)for(int i=0;i<parts.length();i++){JSONObject part=parts.optJSONObject(i);if(part==null)continue;JSONObject in=part.optJSONObject("inlineData");if(in!=null){String d=in.optString("data","");if(!d.isEmpty())playPcm(Base64.decode(d,Base64.DEFAULT));}}}
        JSONObject tr=sc.optJSONObject("outputTranscription");if(tr!=null){String t=tr.optString("text","");if(!t.isEmpty())notifyStatus("connected","🟢 AI উত্তর দিচ্ছে…");}
        if(sc.optBoolean("turnComplete",false))notifyStatus("connected","🟢 সংযুক্ত · কথা বলুন");
    }catch(Exception e){notifyStatus("error",(provider.equals("openrouter")?"OpenRouter":provider.equals("openai")?"OpenAI":"Gemini")+" event parse/handling error: "+e.getMessage()+" · "+(raw==null?"":raw.substring(0,Math.min(220,raw.length()))));}}
    private boolean switchToFallback(String reason){if(fallbackKey==null||fallbackKey.isEmpty()||(!provider.equals("gemini")&&!provider.equals("openrouter")))return false;String old=provider;provider=provider.equals("gemini")?"openrouter":"gemini";apiKey=fallbackKey;fallbackKey="";model=provider.equals("openrouter")?"microsoft/realtime-flash-1":"gemini-3.8-live";openAiSessionCreated=false;reconnectAttempts=0;setupReady=false;WebSocket previous=socket;socket=null;if(previous!=null)previous.close(1000,"Switch provider");stopAudioPipelines();notifyStatus("reconnecting",old+" ব্যর্থ ("+reason+"); "+provider+" fallback চেষ্টা হচ্ছে…");handler.postDelayed(()->{if(running)connectLive();},700);return true;}
    private void handleOpenAiMessage(JSONObject msg){String type=msg.optString("type","");if("session.created".equals(type)){if(openAiSessionCreated)return;openAiSessionCreated=true;try{JSONObject input=new JSONObject().put("format",new JSONObject().put("type","audio/pcm").put("rate",24000));JSONObject output=new JSONObject().put("format",new JSONObject().put("type","audio/pcm").put("rate",24000));JSONObject audio=new JSONObject().put("input",input).put("output",output);JSONObject session=new JSONObject().put("type","realtime").put("output_modalities",new JSONArray().put("audio")).put("audio",audio);if(provider.equals("openai")){input.put("turn_detection",new JSONObject().put("type","semantic_vad"));output.put("voice","marin");session.put("model",model).put("instructions",systemPrompt==null||systemPrompt.isEmpty()?"Speak naturally in Bengali.":systemPrompt);}else{input.put("turn_detection",new JSONObject().put("type","server_vad"));session.put("instructions",systemPrompt==null||systemPrompt.isEmpty()?"Speak naturally in Bengali.":systemPrompt);}if(!socket.send(new JSONObject().put("type","session.update").put("session",session).toString()))throw new IllegalStateException("session.update পাঠানো যায়নি");notifyStatus("connecting",(provider.equals("openrouter")?"OpenRouter":"OpenAI")+" session.created পেয়েছি; session.update পাঠানো হয়েছে…");}catch(Exception e){notifyStatus("error",(provider.equals("openrouter")?"OpenRouter":"OpenAI")+" session config error: "+e.getMessage());stopCall();}return;}if("session.updated".equals(type)){setupReady=true;reconnectAttempts=0;startAudioPipelines();notifyStatus("connected","🟢 "+(provider.equals("openrouter")?"OpenRouter":"OpenAI")+" Realtime সংযুক্ত · কথা বলুন");return;}if("error".equals(type)){JSONObject er=msg.optJSONObject("error");String message=er==null?"API error":er.optString("message","API error");String code=er==null?"":er.optString("code","");String param=er==null?"":er.optString("param","");String detail=message+(code.isEmpty()?"":" ["+code+"]")+(param.isEmpty()?"":" param="+param);if(!switchToFallback(detail)){notifyStatus("error",(provider.equals("openrouter")?"OpenRouter":"OpenAI")+" Realtime: "+detail);stopCall();}return;}if("input_audio_buffer.speech_started".equals(type)){if(playbackQueue!=null)playbackQueue.clear();if(player!=null){try{player.pause();player.flush();player.play();}catch(Exception ignored){}}}if("response.output_audio.delta".equals(type)){String d=msg.optString("delta","");if(!d.isEmpty())playPcm(Base64.decode(d,Base64.DEFAULT));}if("response.output_audio_transcript.delta".equals(type)){notifyStatus("connected","🟢 AI উত্তর দিচ্ছে…");}if("response.done".equals(type))notifyStatus("connected","🟢 সংযুক্ত · কথা বলুন");}
    private void startAudioPipelines(){
        if(!running||!setupReady||recorder!=null)return;
        try{
            int min=AudioRecord.getMinBufferSize(inputSampleRate,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT);
            recorder=new AudioRecord(MediaRecorder.AudioSource.VOICE_COMMUNICATION,inputSampleRate,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,Math.max(min,4096));
            if(recorder.getState()!=AudioRecord.STATE_INITIALIZED)throw new IllegalStateException("মাইক্রোফোন initialise হয়নি");
            try{if(AcousticEchoCanceler.isAvailable()){echoCanceler=AcousticEchoCanceler.create(recorder.getAudioSessionId());if(echoCanceler!=null)echoCanceler.setEnabled(true);}}catch(Exception ignored){}
            try{if(NoiseSuppressor.isAvailable()){noiseSuppressor=NoiseSuppressor.create(recorder.getAudioSessionId());if(noiseSuppressor!=null)noiseSuppressor.setEnabled(true);}}catch(Exception ignored){}
            int outMin=AudioTrack.getMinBufferSize(24000,AudioFormat.CHANNEL_OUT_MONO,AudioFormat.ENCODING_PCM_16BIT);
            player=new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                .setAudioFormat(new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(24000).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                .setBufferSizeInBytes(Math.max(outMin,8192)).setTransferMode(AudioTrack.MODE_STREAM).build();
            if(audioManager!=null){oldAudioMode=audioManager.getMode();oldSpeaker=audioManager.isSpeakerphoneOn();audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);audioManager.setSpeakerphoneOn(true);}
            player.play();playbackQueue=new LinkedBlockingQueue<>();playbackThread=new Thread(()->{while(running&&setupReady&&!Thread.currentThread().isInterrupted()){try{byte[] chunk=playbackQueue.poll(250,TimeUnit.MILLISECONDS);AudioTrack p=player;if(chunk!=null&&p!=null){if(p.getPlayState()!=AudioTrack.PLAYSTATE_PLAYING)p.play();p.write(chunk,0,chunk.length,AudioTrack.WRITE_BLOCKING);}}catch(InterruptedException e){Thread.currentThread().interrupt();break;}catch(Exception ignored){}}},"Dnx-Live-Playback");playbackThread.start();recorder.startRecording();
            micThread=new Thread(()->{byte[] buf=new byte[1280];while(running&&setupReady&&!Thread.currentThread().isInterrupted()){
                AudioRecord r=recorder;if(r==null)break;int n=r.read(buf,0,buf.length);if(n>0)try{
                    byte[] frame=n==buf.length?buf:java.util.Arrays.copyOf(buf,n);
                    WebSocket w=socket;if(w!=null){String b64=Base64.encodeToString(frame,Base64.NO_WRAP);boolean sent;if(provider.equals("openai")||provider.equals("openrouter"))sent=w.send(new JSONObject().put("type","input_audio_buffer.append").put("audio",b64).toString());else{JSONObject a=new JSONObject().put("data",b64).put("mimeType","audio/pcm;rate=16000");sent=w.send(new JSONObject().put("realtimeInput",new JSONObject().put("audio",a)).toString());}if(!sent&&audioErrorReported.compareAndSet(false,true)){notifyStatus("error",(provider.equals("openrouter")?"OpenRouter":provider.equals("openai")?"OpenAI":"Gemini")+" socket audio send queue rejected data");handler.post(()->stopCall());}}
                }catch(Exception e){if(audioErrorReported.compareAndSet(false,true)){notifyStatus("error","Microphone stream error: "+e.getMessage());handler.post(()->stopCall());}}
            }},"Dnx-Live-Microphone");micThread.start();
        }catch(Exception e){if(audioErrorReported.compareAndSet(false,true))notifyStatus("error",(provider.equals("openrouter")?"OpenRouter":provider.equals("openai")?"OpenAI":"Gemini")+" audio pipeline start failed: "+e.getClass().getSimpleName()+" · "+e.getMessage());stopAudioPipelines();stopCall();}
    }
    private void playPcm(byte[] pcm){if(player==null||!running||pcm==null||pcm.length==0)return;LinkedBlockingQueue<byte[]> q=playbackQueue;if(q!=null){if(q.size()>30)q.poll();q.offer(pcm);}}
    private void stopAudioPipelines(){
        setupReady=false;Thread t=micThread;micThread=null;if(t!=null)t.interrupt();Thread pt=playbackThread;playbackThread=null;if(pt!=null)pt.interrupt();if(playbackQueue!=null)playbackQueue.clear();playbackQueue=null;
        try{if(recorder!=null){if(recorder.getRecordingState()==AudioRecord.RECORDSTATE_RECORDING)recorder.stop();recorder.release();}}catch(Exception ignored){}recorder=null;
        try{if(echoCanceler!=null)echoCanceler.release();}catch(Exception ignored){}echoCanceler=null;
        try{if(noiseSuppressor!=null)noiseSuppressor.release();}catch(Exception ignored){}noiseSuppressor=null;
        try{if(player!=null){player.pause();player.flush();player.release();}}catch(Exception ignored){}player=null;
        if(audioManager!=null)try{audioManager.setSpeakerphoneOn(oldSpeaker);audioManager.setMode(oldAudioMode);}catch(Exception ignored){}
    }
    private void stopCall(){running=false;isActive=false;stopAudioPipelines();WebSocket w=socket;socket=null;if(w!=null)w.close(1000,"User ended call");if(client!=null){client.dispatcher().executorService().shutdown();client=null;}stopForeground(true);if(!lastStatusError)notifyStatus("stopped","কল বন্ধ");lastStatusError=false;stopSelf();}
    @Override public void onTaskRemoved(Intent rootIntent){super.onTaskRemoved(rootIntent);}
    @Override public void onDestroy(){stopCall();super.onDestroy();}
}
