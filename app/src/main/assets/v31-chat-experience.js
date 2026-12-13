/* DARK NEXUS AI v31 — Dedicated Chat Experience
 * Keeps the existing chat engine and element IDs intact; only adds a dedicated shell.
 */
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
function make(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
function style(){if($('nx31ChatStyle'))return;var s=document.createElement('style');s.id='nx31ChatStyle';s.textContent=
'#tab-chat{gap:0!important;padding:0!important;overflow:hidden!important;background:radial-gradient(ellipse at 50% -15%,rgba(99,50,170,.22),transparent 58%)}'+
'#tab-chat .nx31-chat-head{display:flex;align-items:center;gap:9px;padding:10px 11px;border:1px solid rgba(139,92,246,.3);border-radius:16px;background:linear-gradient(135deg,rgba(31,20,53,.98),rgba(12,16,31,.98));box-shadow:0 8px 24px #0004}'+
'#tab-chat .nx31-brand{min-width:0;flex:1}#tab-chat .nx31-brand b{display:block;font-size:.94rem;letter-spacing:.3px}#tab-chat .nx31-brand small{display:block;color:#a99cbd;font-size:.66rem;margin-top:2px}'+
'#tab-chat .nx31-head-btn{width:38px;height:38px;border:1px solid #49336b;background:#1a1530;color:#f5efff;border-radius:12px;font-size:1rem;display:grid;place-items:center;cursor:pointer}'+
'#tab-chat .nx31-chat-tools{display:none;position:absolute;right:10px;top:62px;z-index:110;width:min(260px,calc(100vw - 28px));padding:9px;border:1px solid #563b7d;border-radius:15px;background:#100d1c;box-shadow:0 14px 38px #000b;gap:6px}#tab-chat .nx31-chat-tools.open{display:grid}'+
'#tab-chat .nx31-tool-item{width:100%;text-align:left;padding:10px;border-radius:10px;border:1px solid #302544;background:#1a1427;color:#f5efff;font-size:.78rem}'+
'#tab-chat .nx31-search{display:none;padding:8px 10px;border:1px solid #392b54;border-radius:12px;background:#110e1b}#tab-chat .nx31-search.open{display:block}'+
'#tab-chat .nx31-search input{background:#08070d;border-color:#382a50}#tab-chat .nx31-chat-body{display:flex;flex:1;min-height:0;flex-direction:column;gap:8px;overflow:hidden;padding-top:8px}'+
'#tab-chat .chat-bar-mini{border:1px solid #302544;border-radius:12px;background:rgba(17,14,27,.9);padding:7px 9px}'+
'#tab-chat .chat-box{padding:8px 3px 12px}#tab-chat .input-row{border:1px solid #554075;background:linear-gradient(135deg,#171225,#101421);box-shadow:0 5px 22px #0005}'+
'#tab-chat .msg.user{background:linear-gradient(135deg,#5b36a2,#37306c);border:1px solid #8663c7}#tab-chat .msg.ai{background:rgba(24,20,36,.96);border:1px solid #302744}'+
'#tab-chat .nx31-live-strip{border:1px solid #49346a;border-radius:13px;padding:8px 10px;background:linear-gradient(110deg,#1a1230,#111a2a)}'+
'#tab-chat .nx31-hidden{display:none!important}';
document.head.appendChild(s);}
function init(){
var root=$('tab-chat');if(!root||$('nx31ChatHead'))return;
style();
var old=Array.from(root.children),head=make('div','nx31-chat-head');head.id='nx31ChatHead';
var brand=make('div','nx31-brand');brand.innerHTML='<b>✦ DARK NEXUS CHAT</b><small id="nx31ThreadLabel">আপনার AI কথোপকথন</small>';
var newBtn=make('button','nx31-head-btn','＋');newBtn.type='button';newBtn.title='নতুন চ্যাট';newBtn.onclick=function(){if(window.createNewThread)window.createNewThread();};
var searchBtn=make('button','nx31-head-btn','⌕');searchBtn.type='button';searchBtn.title='এই চ্যাটে খুঁজুন';
var menuBtn=make('button','nx31-head-btn','⋮');menuBtn.type='button';menuBtn.title='Chat Menu';
head.append(brand,newBtn,searchBtn,menuBtn);
var search=make('div','nx31-search');search.id='nx31SearchBox';var inp=document.createElement('input');inp.type='search';inp.placeholder='এই কথোপকথনে খুঁজুন…';search.appendChild(inp);
var tools=make('div','nx31-chat-tools');tools.id='nx31ChatTools';
var body=make('div','nx31-chat-body');body.id='nx31ChatBody';
old.forEach(function(n){body.appendChild(n);});
root.style.position='relative';root.append(head,search,tools,body);
function item(label,fn){var b=make('button','nx31-tool-item',label);b.type='button';b.onclick=function(){tools.classList.remove('open');fn();};tools.appendChild(b);}
item('＋ নতুন কথোপকথন',function(){if(window.createNewThread)window.createNewThread();});
item('🗂️ সব কথোপকথন / History',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('history');else if(window.toggleDrawer)window.toggleDrawer();});
item('⚙️ AI Model ও Persona',function(){var p=$('personaSelect');if(p)p.scrollIntoView({behavior:'smooth',block:'center'});});
item('🧠 Blueprint চালু / বন্ধ',function(){var c=$('chatBlueprintChk');if(c){c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}));}});
item('🌐 Web Search চালু / বন্ধ',function(){var c=$('webSearchChk');if(c){c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}));}});
item('🎙️ Live Call Center',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('voice');});
item('🧹 বর্তমান চ্যাট পরিষ্কার',function(){if(window.clearCurrentChat)window.clearCurrentChat();else if(window.clearCurrentThread)window.clearCurrentThread();else if(window.getCurrentThread&&window.saveThreads){var cur=window.getCurrentThread(),all=window.getThreads(),target=all.find(function(x){return x.id===cur.id;});if(target&&confirm('বর্তমান কথোপকথনের মেসেজ মুছবেন?')){target.messages=[];window.saveThreads(all);window.renderChatHistory&&window.renderChatHistory();}}});
searchBtn.onclick=function(){search.classList.toggle('open');if(search.classList.contains('open'))inp.focus();};
menuBtn.onclick=function(){tools.classList.toggle('open');};
inp.oninput=function(){var q=inp.value.trim().toLowerCase(),msgs=root.querySelectorAll('.msg-wrap');msgs.forEach(function(m){m.classList.toggle('nx31-hidden',!!q&&!m.textContent.toLowerCase().includes(q));});};
document.addEventListener('click',function(e){if(!tools.contains(e.target)&&!menuBtn.contains(e.target))tools.classList.remove('open');});
var thread=window.getCurrentThread?window.getCurrentThread():null;
if(thread&&thread.title)$('nx31ThreadLabel').textContent=thread.title;
var observer=new MutationObserver(function(){var t=window.getCurrentThread?window.getCurrentThread():null;if(t&&$('nx31ThreadLabel'))$('nx31ThreadLabel').textContent=t.title||'আপনার AI কথোপকথন';});
observer.observe(body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
