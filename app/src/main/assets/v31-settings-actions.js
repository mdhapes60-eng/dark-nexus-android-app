/* DARK NEXUS AI v31 — Functional settings actions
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
function jump(id){var n=$(id);if(n){if(window.nxShowLegacySettings)window.nxShowLegacySettings();n.scrollIntoView({behavior:'smooth',block:'center'});}}
function editor(id,host){
var cfg=window.getCfg?window.getCfg():{};
var box=document.createElement('div');box.className='card';box.style.marginTop='10px';
function save(label,fn){box.appendChild(btn(label,function(){try{fn();status(box,'✓ সংরক্ষণ সম্পন্ন হয়েছে।');}catch(e){status(box,'সংরক্ষণ করা যায়নি: '+e.message);}},'green'));}
if(id==='profile'){
var r=row(),name=field('আপনার নাম','nx31ProfileName',read('nx31_profile_name',''),'নাম লিখুন'),nick=field('পছন্দের সম্বোধন','nx31ProfileNick',read('nx31_profile_nick',''),'যেমন: বন্ধু');r.append(name,nick);box.append(r);
save('প্রোফাইল সংরক্ষণ',function(){localStorage.setItem('nx31_profile_name',$('nx31ProfileName').value.trim());localStorage.setItem('nx31_profile_nick',$('nx31ProfileNick').value.trim());});
}else if(id==='provider'){
box.append(note('নিরাপত্তার জন্য API Key এখানে দেখানো হবে না। বিদ্যমান API Key পেজে গিয়ে Key যোগ/পরিবর্তন করুন।'));
save('AI Provider ও API Key খুলুন',function(){jump('apiKeySection');});
}else if(id==='fallback'){
var r=row();r.append(select('প্রাথমিক Provider','nx31Primary',[['gemini','Gemini'],['groq','Groq'],['openrouter','OpenRouter']],cfg.provider||'gemini'));r.append(select('Fallback আচরণ','nx31Fallback',[['auto','স্বয়ংক্রিয় Provider Fallback'],['off','Fallback বন্ধ']],read('nx31_fallback_mode','auto')));box.append(r);
save('Fallback পছন্দ সংরক্ষণ',function(){cfg.provider=$('nx31Primary').value;if(window.saveCfg)window.saveCfg(cfg);else localStorage.setItem('dark_nexus_v17',JSON.stringify(cfg));localStorage.setItem('nx31_fallback_mode',$('nx31Fallback').value);});
var log=read('nx31_fallback_log',[])||[];box.append(note('বর্তমান AI ইঞ্জিন উপলব্ধ API Key-গুলোর মধ্যে স্বয়ংক্রিয়ভাবে বিকল্প চেষ্টা করে। সাম্প্রতিক ব্যর্থতা: '+log.length+'টি।'));var logs=document.createElement('div');logs.className='status-box';logs.textContent=log.slice(0,5).map(function(x){return x.at+' · '+x.provider+' · '+x.error;}).join('\\n')||'এখনো কোনো Fallback Error Log নেই।';box.append(logs);
}else if(id==='phone'){
box.append(note('Android ফোন নিয়ন্ত্রণের জন্য Accessibility/Overlay অনুমতি প্রয়োজন। অনুমতি ছাড়া কোনো অ্যাকশন চালানো হবে না।'));
box.append(btn('Accessibility Settings খুলুন',function(){if(window.AndroidBridge&&AndroidBridge.openAccessibility)AndroidBridge.openAccessibility();else alert('এই Android Bridge এই build-এ পাওয়া যায়নি।');}));
box.append(btn('Overlay / Floating Control',function(){if(window.AndroidBridge&&AndroidBridge.startBubble)AndroidBridge.startBubble();else alert('Overlay Bridge পাওয়া যায়নি।');}));box.append(btn('এখনকার Screen Scan',function(){if(window.scanScreenVision)window.scanScreenVision();else alert('Screen Vision module পাওয়া যায়নি।');}));box.append(btn('স্ক্রিন AI-কে পাঠান',function(){if(window.sendScreenSnapshotToChat)window.sendScreenSnapshotToChat();else alert('Screen Snapshot module পাওয়া যায়নি।');}));
}else if(id==='safety'){
box.append(note('সংবেদনশীল কাজের আগে নিশ্চিতকরণ নীতি চালু রাখুন।'));
var r=row();r.append(select('Confirmation Policy','nx31Confirm',[['always','প্রতিবার অনুমতি চাইবে'],['sensitive','শুধু সংবেদনশীল কাজে'],['off','বন্ধ (প্রস্তাবিত নয়)']],read('nx31_confirm_policy','always')));box.append(r);
save('Safety Policy সংরক্ষণ',function(){localStorage.setItem('nx31_confirm_policy',$('nx31Confirm').value);});
}else if(id==='voice'){
var r=row();r.append(select('Voice Engine','nx31VoiceEngine',[['smart','Smart'],['android','Android TTS'],['browser','Browser Speech']],cfg.voiceEngine||'smart'));r.append(select('Voice Style','nx31VoiceGender',[['female','Female'],['male','Male']],cfg.voiceGender||'female'));box.append(r);
save('Voice পছন্দ সংরক্ষণ',function(){cfg.voiceEngine=$('nx31VoiceEngine').value;cfg.voiceGender=$('nx31VoiceGender').value;if(window.saveCfg)window.saveCfg(cfg);else localStorage.setItem('dark_nexus_v17',JSON.stringify(cfg));});
box.append(btn('Voice Settings / Preview খুলুন',function(){jump('voiceEngineSelect');}));
}else if(id==='call'){
box.append(note('বর্তমান Live Call engine Speech Recognition + TTS ভিত্তিক; এটি এখনো প্রকৃত Full-Duplex ফোনকল নয়।'));
box.append(btn('Live Call Center খুলুন',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('voice');}));
}else if(id==='mood'){
var r=row();r.append(select('পছন্দের ব্যক্তিত্ব','nx31Mood',[['friendly','বন্ধুত্বপূর্ণ'],['sweet','মিষ্টি'],['emotional','আবেগময়'],['playful','মজার'],['calm','শান্ত'],['formal','পেশাদার']],read('nx31_mood','friendly')));box.append(r);
save('Personality সংরক্ষণ',function(){localStorage.setItem('nx31_mood',$('nx31Mood').value);});
}else if(id==='memory'){
var notes=read('dark_nexus_notes',[])||[];box.append(note('সংরক্ষিত নোট: '+notes.length+'টি। বিদ্যমান নোট ম্যানেজার খুলুন অথবা স্থানীয় স্মৃতি-সূচি দেখুন।'));
box.append(btn('স্মার্ট নোট খুলুন',function(){if(window.navTo)window.navTo('notes');}));
var addBox=document.createElement('textarea');addBox.id='nx31MemoryNew';addBox.rows=2;addBox.placeholder='নতুন স্মৃতি / নোট লিখুন…';box.append(addBox);box.append(btn('＋ স্মৃতিতে সংরক্ষণ',function(){var txt=addBox.value.trim();if(!txt)return;var all=read('dark_nexus_notes',[])||[];all.unshift({id:Date.now(),text:txt,date:new Date().toLocaleDateString('bn-BD')});write('dark_nexus_notes',all);addBox.value='';status(box,'নোটটি স্থানীয় Memory-তে সংরক্ষণ হয়েছে।');}));var q=field('নোটে খুঁজুন','nx31MemorySearch','','শব্দ লিখুন');box.append(q);
var result=note('');box.append(result);$('nx31MemorySearch').oninput=function(){var term=this.value.toLowerCase();var found=notes.filter(function(n){return String(typeof n==='string'?n:(n.text||n.content||'')).toLowerCase().includes(term);});result.textContent=term?('মিলেছে: '+found.length+'টি — '+found.slice(0,3).map(function(n){return typeof n==='string'?n:(n.text||n.content||'');}).join(' · ')):'অনুসন্ধানের শব্দ লিখুন।';};
}else if(id==='history'){
box.append(note('চ্যাট History-তে পুরোনো Thread খোলা, নতুন চ্যাট ও সার্চ করা যাবে।'));
box.append(btn('History খুলুন',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('history');else if(window.navTo)window.navTo('history');}));
box.append(btn('Backup / Restore Settings',function(){jump('backupFileInput');}));
}else if(id==='privacy'){
box.append(note('API Key প্রকাশ করা হয় না। Local action log এবং Android permission control নিচে পাওয়া যাবে।'));
box.append(btn('Privacy Dashboard খুলুন',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('privacy');}));
}else if(id==='performance'){
box.append(note('Response Time কেবল বাস্তবে মাপা হলে দেখানো হবে; অনুমানভিত্তিক সংখ্যা দেখানো হবে না।'));
box.append(btn('Diagnostics খুলুন',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('performance');}));
}else if(id==='appearance'){
var r=row();r.append(select('Theme','nx31Theme',[['crimson','Crimson'],['purple','Purple'],['blue','Blue'],['green','Green'],['gold','Gold'],['rose','Rose']],cfg.theme||'crimson'));box.append(r);
save('Theme সংরক্ষণ',function(){cfg.theme=$('nx31Theme').value;if(window.saveCfg)window.saveCfg(cfg);else localStorage.setItem('dark_nexus_v17',JSON.stringify(cfg));if(window.applyAppearance)window.applyAppearance(cfg);});
box.append(btn('সম্পূর্ণ Appearance Settings',function(){jump('themeSelect');}));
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
function update(){var txt=title.textContent||'';if(!txt||txt===last)return;last=txt;var old=$('nx31SettingsEditor');if(old)old.remove();var id=txt.indexOf('Personal Profile')>=0?'profile':txt.indexOf('AI Provider')>=0?'provider':txt.indexOf('Smart AI Fallback')>=0?'fallback':txt.indexOf('Phone Control')>=0?'phone':txt.indexOf('Permissions & Safety')>=0?'safety':txt.indexOf('Voice & Live')>=0?'voice':txt.indexOf('Live Call Center')>=0?'call':txt.indexOf('Mood & Personality')>=0?'mood':txt.indexOf('Memory Intelligence')>=0?'memory':txt.indexOf('Chat & History')>=0?'history':txt.indexOf('Privacy Dashboard')>=0?'privacy':txt.indexOf('Performance Monitor')>=0?'performance':txt.indexOf('Appearance & Experience')>=0?'appearance':txt.indexOf('About DARK')>=0?'about':'';if(!id)return;var host=document.createElement('div');host.id='nx31SettingsEditor';host.style.gridColumn='1/-1';editor(id,host);actions.parentNode.appendChild(host);}
new MutationObserver(update).observe(title,{childList:true,subtree:true,characterData:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
