/* DARK NEXUS AI v33 — Provider diagnostics and functional settings actions
 * Uses existing app settings and local storage. Never displays stored API secrets.
 */
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var read=function(k,f){try{var v=localStorage.getItem(k);return v==null?f:JSON.parse(v);}catch(_){return f;}};
var write=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(_){return false;}};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
function btn(label,fn,kind){var b=document.createElement('button');b.className='btn '+(kind||'sec');b.type='button';b.textContent=label;b.onclick=fn;return b;}
function field(label,id,value,placeholder,type){var w=document.createElement('div');w.style.cssText='display:flex;flex-direction:column;gap:4px;min-width:0;flex:1 1 140px';var l=document.createElement('label');l.textContent=label;var i=document.createElement('input');i.id=id;i.type=type||'text';i.value=value||'';i.placeholder=placeholder||'';w.append(l,i);return w;}
function select(label,id,options,value){var w=document.createElement('div');w.style.cssText='display:flex;flex-direction:column;gap:4px;min-width:0;flex:1 1 140px';var l=document.createElement('label');l.textContent=label;var s=document.createElement('select');s.id=id;options.forEach(function(o){var x=document.createElement('option');x.value=o[0];x.textContent=o[1];s.appendChild(x);});s.value=value||options[0][0];w.append(l,s);return w;}
function row(){var r=document.createElement('div');r.className='row';r.style.alignItems='end';return r;}
function note(text){var p=document.createElement('p');p.className='hint';p.textContent=text;return p;}
function status(parent,text){var p=note(text);p.style.color='#86efac';p.setAttribute('role','status');parent.appendChild(p);}
async function testProvider(provider,button,result){
 var cfg=window.getCfg?window.getCfg():{},key=cfg.keys&&cfg.keys[provider];
 if(!key){result.textContent='এই Provider-এর API Key সংরক্ষিত নেই।';result.style.color='#fbbf24';return;}
 if(typeof streamSingleProvider!=='function'){result.textContent='AI streaming engine পাওয়া যায়নি।';result.style.color='#fb7185';return;}
 var defaults={gemini:'gemini-3.5-flash-lite',groq:'qwen/qwen3.8-27b',openrouter:'openrouter/free'};
 var model=(cfg.models&&cfg.models[provider])||((typeof DEFAULTS!=='undefined'&&DEFAULTS[provider])?DEFAULTS[provider].model:defaults[provider]),started=Date.now();
 button.disabled=true;button.textContent='পরীক্ষা চলছে…';result.textContent=provider+' সংযোগ পরীক্ষা হচ্ছে…';result.style.color='var(--muted)';
 try{
  var answer=await streamSingleProvider(provider,key,model,[{role:'user',content:'Reply with exactly: OK'}],'',[],null,function(){},false);
  if(!String(answer||'').trim())throw new Error('API থেকে খালি উত্তর এসেছে।');
  var ms=Date.now()-started,entry={provider:provider,model:model,ok:true,ms:ms,at:new Date().toLocaleString()};
  var history=read('nx33_provider_tests',[])||[];history.unshift(entry);write('nx33_provider_tests',history.slice(0,20));
  result.textContent='✓ সংযোগ সফল · '+model+' · '+ms+' ms';result.style.color='#86efac';
 }catch(e){
  var message=String(e&&e.message||e).slice(0,180),entry={provider:provider,model:model,ok:false,error:message,at:new Date().toLocaleString()};
  var history=read('nx33_provider_tests',[])||[];history.unshift(entry);write('nx33_provider_tests',history.slice(0,20));
  result.textContent='✕ ব্যর্থ · '+message;result.style.color='#fda4af';
 }finally{button.disabled=false;button.textContent=provider==='gemini'?'Gemini পরীক্ষা':provider==='groq'?'Groq পরীক্ষা':'OpenRouter পরীক্ষা';}
}
var moved=[];
function dock(node,host){if(!node||!node.parentNode)return;var marker=document.createComment('nx31-dock');node.parentNode.insertBefore(marker,node);moved.push({node:node,marker:marker});host.appendChild(node);}
function restoreMoved(){moved.forEach(function(x){if(x.marker.parentNode)x.marker.parentNode.insertBefore(x.node,x.marker);x.marker.remove();});moved=[];}
function legacy(){return $('nxLegacySettings');}
function cardFor(id){var root=legacy();if(!root)return null;var el=$(id);return el?el.closest('.card'):null;}
function editor(id,host){
var cfg=window.getCfg?window.getCfg():{};
var box=document.createElement('div');box.className='card';box.style.marginTop='10px';
function save(label,fn){box.appendChild(btn(label,function(){try{fn();status(box,'✓ সংরক্ষণ সম্পন্ন হয়েছে।');}catch(e){status(box,'সংরক্ষণ করা যায়নি: '+e.message);}},'green'));}
if(id==='profile'){
var r=row(),name=field('আপনার নাম','nx31ProfileName',read('nx31_profile_name',''),'নাম লিখুন'),nick=field('পছন্দের সম্বোধন','nx31ProfileNick',read('nx31_profile_nick',''),'যেমন: বন্ধু');r.append(name,nick);box.append(r);
save('প্রোফাইল সংরক্ষণ',function(){localStorage.setItem('nx31_profile_name',$('nx31ProfileName').value.trim());localStorage.setItem('nx31_profile_nick',$('nx31ProfileNick').value.trim());});
}else if(id==='provider'){
box.append(note('Provider, API Key, Model নির্বাচন ও সংরক্ষণ—সবকিছু এই অংশেই করুন। সংরক্ষিত Key নিরাপত্তার জন্য আড়াল রাখা হবে।'));
var api= $('apiKeySection');if(api)dock(api,box);else box.append(note('API Key প্যানেল পাওয়া যায়নি।'));
var diag=document.createElement('div');diag.className='card';diag.style.marginTop='10px';diag.appendChild(note('প্রতিটি সংরক্ষিত Provider-কে আলাদাভাবে ছোট পরীক্ষামূলক অনুরোধ পাঠিয়ে সংযোগ যাচাই করুন। API Key কখনো স্ক্রিনে দেখানো হবে না।'));
var testResult=note('এখনো কোনো পরীক্ষা চালানো হয়নি।');testResult.setAttribute('role','status');
[['gemini','Gemini পরীক্ষা'],['groq','Groq পরীক্ষা'],['openrouter','OpenRouter পরীক্ষা']].forEach(function(item){var b=btn(item[1],function(){testProvider(item[0],b,testResult);});diag.appendChild(b);});
diag.appendChild(testResult);
var tests=read('nx33_provider_tests',[])||[];if(tests.length)diag.appendChild(note('সর্বশেষ পরীক্ষা: '+tests.slice(0,3).map(function(t){return t.provider+' '+(t.ok?'✓':'✕')+(t.ms?' '+t.ms+'ms':'');}).join(' · ')));
box.appendChild(diag);
}else if(id==='fallback'){
var r=row();r.append(select('প্রাথমিক Provider','nx31Primary',[['gemini','Gemini'],['groq','Groq'],['openrouter','OpenRouter']],cfg.provider||'gemini'));r.append(select('Fallback আচরণ','nx31Fallback',[['auto','স্বয়ংক্রিয় Provider Fallback'],['off','Fallback বন্ধ']],read('nx31_fallback_mode','auto')));box.append(r);
save('Fallback পছন্দ সংরক্ষণ',function(){cfg.provider=$('nx31Primary').value;if(window.saveCfg)window.saveCfg(cfg);else localStorage.setItem('dark_nexus_v17',JSON.stringify(cfg));localStorage.setItem('nx31_fallback_mode',$('nx31Fallback').value);});
var log=read('nx31_fallback_log',[])||[];box.append(note('বর্তমান AI ইঞ্জিন উপলব্ধ API Key-গুলোর মধ্যে স্বয়ংক্রিয়ভাবে বিকল্প চেষ্টা করে। সাম্প্রতিক ব্যর্থতা: '+log.length+'টি।'));var logs=document.createElement('div');logs.className='status-box';logs.textContent=log.slice(0,5).map(function(x){return x.at+' · '+x.provider+' · '+x.error;}).join('\\n')||'এখনো কোনো Fallback Error Log নেই।';box.append(logs);
box.append(btn('Fallback Error Log মুছুন',function(){localStorage.removeItem('nx31_fallback_log');logs.textContent='Fallback Error Log পরিষ্কার করা হয়েছে।';},'red'));
}else if(id==='phone'){
box.append(note('Android ফোন নিয়ন্ত্রণের জন্য Accessibility/Overlay অনুমতি প্রয়োজন। অনুমতি ছাড়া কোনো অ্যাকশন চালানো হবে না।'));
var legacyRoot=legacy(),perm=legacyRoot&&legacyRoot.querySelector('.chk-grid');if(perm)dock(perm,box);
var vision=$('screenVisionPanel');if(vision)dock(vision,box);
['batteryCareChk','readNotifChk'].forEach(function(k){var n=$(k);if(n&&n.parentNode)dock(n.parentNode,box);});
box.append(btn('Accessibility Settings খুলুন',function(){if(window.AndroidBridge&&AndroidBridge.openAccessibility)AndroidBridge.openAccessibility();else alert('এই Android Bridge এই build-এ পাওয়া যায়নি।');}));
box.append(btn('Overlay / Floating Control',function(){if(window.AndroidBridge&&AndroidBridge.startBubble)AndroidBridge.startBubble();else alert('Overlay Bridge পাওয়া যায়নি।');}));box.append(btn('এখনকার Screen Scan',function(){if(window.scanScreenVision)window.scanScreenVision();else alert('Screen Vision module পাওয়া যায়নি।');}));box.append(btn('স্ক্রিন AI-কে পাঠান',function(){if(window.sendScreenSnapshotToChat)window.sendScreenSnapshotToChat();else alert('Screen Snapshot module পাওয়া যায়নি।');}));
}else if(id==='safety'){
box.append(note('সংবেদনশীল কাজের আগে নিশ্চিতকরণ নীতি চালু রাখুন।'));
var r=row();r.append(select('Confirmation Policy','nx31Confirm',[['always','প্রতিবার অনুমতি চাইবে'],['sensitive','শুধু সংবেদনশীল কাজে'],['off','বন্ধ (প্রস্তাবিত নয়)']],read('nx31_confirm_policy','always')));box.append(r);
save('Safety Policy সংরক্ষণ',function(){localStorage.setItem('nx31_confirm_policy',$('nx31Confirm').value);});
}else if(id==='voice'){
box.append(note('কণ্ঠ নির্বাচন, ইঞ্জিন এবং টেস্ট—সব নিয়ন্ত্রণ এই ক্যাটাগরির ভেতরেই থাকবে।'));
var vr=$('voiceGenderSelect');if(vr&&vr.parentNode)dock(vr.parentNode,box);
var test=Array.from((legacy()||document).querySelectorAll('button')).find(function(b){return (b.textContent||'').indexOf('কণ্ঠ টেস্ট করুন')>=0;});if(test)dock(test,box);
box.append(note('উপরের বিদ্যমান Voice Engine ও Voice Gender নিয়ন্ত্রণগুলো সরাসরি ব্যবহার করুন; পরিবর্তন হলে অ্যাপের বর্তমান সেটিংস সেভ ফাংশন চলবে।'));
}else if(id==='call'){
box.append(note('Live Call Provider নির্বাচন, চালু ও বন্ধ—সব নিয়ন্ত্রণ এই অংশে। Gemini/OpenAI Native Live-এ API Key ও সমর্থিত মডেল প্রয়োজন; Groq মোড Android Speech Recognition/TTS ব্যবহার করে।'));
var liveRow=row();var savedLive=read('nx33_live_provider','groq');if(!['groq','gemini','openrouter'].includes(savedLive))savedLive='gemini';liveRow.append(select('Live Call Provider','nx33SettingsLiveProvider',[['groq','Groq + Android Voice'],['gemini','Gemini Live'],['openrouter','OpenRouter Realtime Preview']],savedLive));box.append(liveRow);
$('nx33SettingsLiveProvider').onchange=function(){localStorage.setItem('nx33_live_provider',this.value);if($('liveCallProviderSelect'))$('liveCallProviderSelect').value=this.value;};
var callStatus=note($('liveCallStatus')?$('liveCallStatus').textContent:'সেশন বন্ধ');callStatus.id='nx31SettingsCallStatus';box.append(callStatus);
box.append(btn('▶ লাইভ কল চালু',function(){var p=$('nx33SettingsLiveProvider').value;localStorage.setItem('nx33_live_provider',p);if($('liveCallProviderSelect'))$('liveCallProviderSelect').value=p;if(window.startLiveCallSessionUi){window.startLiveCallSessionUi();callStatus.textContent='সংযোগের চেষ্টা চলছে…';setTimeout(function(){if($('liveCallStatus'))callStatus.textContent=$('liveCallStatus').textContent;},700);}else callStatus.textContent='Live Call module পাওয়া যায়নি।';},'green'));
box.append(btn('■ লাইভ কল বন্ধ',function(){if(window.stopLiveCallSessionUi)window.stopLiveCallSessionUi();callStatus.textContent=$('liveCallStatus')?$('liveCallStatus').textContent:'কল বন্ধ';}));
}else if(id==='mood'){
var r=row();r.append(select('পছন্দের ব্যক্তিত্ব','nx31Mood',[['friendly','বন্ধুত্বপূর্ণ'],['sweet','মিষ্টি'],['emotional','আবেগময়'],['playful','মজার'],['calm','শান্ত'],['formal','পেশাদার']],read('nx31_mood','friendly')));box.append(r);
save('Personality সংরক্ষণ',function(){localStorage.setItem('nx31_mood',$('nx31Mood').value);});
}else if(id==='memory'){
var notes=read('dark_nexus_notes',[])||[];box.append(note('সংরক্ষিত নোট: '+notes.length+'টি। বিদ্যমান নোট ম্যানেজারও ব্যবহার করতে পারবেন।'));
box.append(btn('স্মার্ট নোট খুলুন',function(){if(window.navTo)window.navTo('notes');}));
var addBox=document.createElement('textarea');addBox.id='nx31MemoryNew';addBox.rows=2;addBox.placeholder='নতুন স্মৃতি / নোট লিখুন…';box.append(addBox);box.append(btn('＋ স্মৃতিতে সংরক্ষণ',function(){var txt=addBox.value.trim();if(!txt)return;var all=read('dark_nexus_notes',[])||[];all.unshift({id:Date.now(),text:txt,date:new Date().toLocaleDateString('bn-BD')});write('dark_nexus_notes',all);addBox.value='';status(box,'নোটটি স্থানীয় Memory-তে সংরক্ষণ হয়েছে।');}));var q=field('নোটে খুঁজুন','nx31MemorySearch','','শব্দ লিখুন');box.append(q);
var result=note('');box.append(result);$('nx31MemorySearch').oninput=function(){var term=this.value.toLowerCase(),fresh=read('dark_nexus_notes',[])||[];var found=fresh.filter(function(n){return String(typeof n==='string'?n:(n.text||n.content||'')).toLowerCase().includes(term);});result.textContent=term?('মিলেছে: '+found.length+'টি — '+found.slice(0,3).map(function(n){return typeof n==='string'?n:(n.text||n.content||'');}).join(' · ')):'অনুসন্ধানের শব্দ লিখুন।';};
}else if(id==='history'){
box.append(note('চ্যাট History-তে পুরোনো Thread খোলা, নতুন চ্যাট ও সার্চ করা যাবে।'));
box.append(btn('History খুলুন',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('history');else if(window.navTo)window.navTo('history');}));
var backup=Array.from((legacy()||document).querySelectorAll('button')).find(function(b){return (b.getAttribute('onclick')||'').indexOf('exportBackup()')>=0;});
var restore=Array.from((legacy()||document).querySelectorAll('button')).find(function(b){return (b.getAttribute('onclick')||'').indexOf("backupFileInput")>=0;});
if(backup)dock(backup,box);if(restore)dock(restore,box);if($('backupFileInput'))dock($('backupFileInput'),box);
}else if(id==='privacy'){
box.append(note('API Key প্রকাশ করা হয় না। Local action log এবং Android permission control নিচে পাওয়া যাবে।'));
box.append(btn('Privacy Dashboard খুলুন',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('privacy');}));box.append(btn('সব চ্যাট মুছুন',function(){if(window.clearAllChatsPrivacy)window.clearAllChatsPrivacy();}));box.append(btn('অ্যাপের সব স্থানীয় ডেটা রিসেট',function(){if(window.resetAllDataPrivacy)window.resetAllDataPrivacy();},'red'));
}else if(id==='performance'){
box.append(note('Response Time কেবল বাস্তবে মাপা হলে দেখানো হবে; অনুমানভিত্তিক সংখ্যা দেখানো হবে না।'));
box.append(btn('Diagnostics খুলুন',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('performance');}));
}else if(id==='appearance'){
box.append(note('Theme, Wallpaper ও Font নির্বাচন এই ক্যাটাগরির মধ্যেই পাওয়া যাবে।'));
var appearanceCard=cardFor('themeSelect');if(appearanceCard)dock(appearanceCard,box);else box.append(note('Appearance controls পাওয়া যায়নি।'));
}else if(id==='about'){
box.append(note('DARK NEXUS AI · v31.0 Ultimate Intelligence Upgrade'));
box.append(btn('About ও Version Info',function(){var a=$('aboutModal');if(a)a.classList.add('open');}));
}
host.appendChild(box);
}
function mount(){
var detail=$('nxuDetail');if(!detail)return;
var title=$('nxuDetailTitle'),actions=$('nxuDetailActions');if(!title||!actions)return;
var last='';
function update(){var txt=title.textContent||'';if(!txt||txt===last)return;last=txt;var old=$('nx31SettingsEditor');if(old){restoreMoved();old.remove();}var id=txt.indexOf('Personal Profile')>=0?'profile':txt.indexOf('AI Provider')>=0?'provider':txt.indexOf('Smart AI Fallback')>=0?'fallback':txt.indexOf('Phone Control')>=0?'phone':txt.indexOf('Permissions & Safety')>=0?'safety':txt.indexOf('Voice & Live')>=0?'voice':txt.indexOf('Live Call Center')>=0?'call':txt.indexOf('Mood & Personality')>=0?'mood':txt.indexOf('Memory Intelligence')>=0?'memory':txt.indexOf('Chat & History')>=0?'history':txt.indexOf('Privacy Dashboard')>=0?'privacy':txt.indexOf('Performance Monitor')>=0?'performance':txt.indexOf('Appearance & Experience')>=0?'appearance':txt.indexOf('About DARK')>=0?'about':'';if(!id)return;var host=document.createElement('div');host.id='nx31SettingsEditor';host.style.gridColumn='1/-1';editor(id,host);actions.parentNode.appendChild(host);}
new MutationObserver(update).observe(title,{childList:true,subtree:true,characterData:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
