/* DARK NEXUS AI v34.1 — Chat Visibility Recovery
 * Visual layer only: preserves the existing chat engine, message IDs, composer and thread storage.
 */
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
function make(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
function style(){
 if($('nx32ChatStyle'))return;
 var s=document.createElement('style');s.id='nx32ChatStyle';
 s.textContent=
 '#tab-chat{gap:0!important;padding:0!important;overflow:hidden!important;position:relative;background:radial-gradient(ellipse at 50% -12%,rgba(123,67,221,.30),transparent 48%),radial-gradient(ellipse at 100% 55%,rgba(15,126,181,.10),transparent 42%),linear-gradient(160deg,#090711,#0b0b16 58%,#080a12)!important}'+
 '#tab-chat:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.23;background-image:radial-gradient(1px 1px at 12% 18%,#c4b5fd 99%,transparent),radial-gradient(1px 1px at 76% 32%,#93c5fd 99%,transparent),radial-gradient(1px 1px at 48% 78%,#e9d5ff 99%,transparent);background-size:170px 170px;animation:nx32Dust 22s linear infinite}'+
 '@keyframes nx32Dust{to{background-position:170px 170px}}'+
 '#tab-chat .nx31-chat-head{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:11px 12px;margin:0 0 7px;border:1px solid rgba(167,139,250,.34);border-radius:19px;background:linear-gradient(135deg,rgba(32,20,57,.94),rgba(12,17,34,.94));box-shadow:0 12px 34px #0007,inset 0 1px #ffffff18;backdrop-filter:blur(18px)}'+
 '#tab-chat .nx32-orb{position:relative;flex:0 0 43px;width:43px;height:43px;border-radius:50%;background:radial-gradient(circle at 32% 25%,#fff 0 3%,#c4b5fd 8%,#8b5cf6 26%,#312064 58%,#0b1020 76%);box-shadow:0 0 12px #a78bfa99,0 0 27px #7c3aed66,inset -5px -7px 12px #03040c;transform-style:preserve-3d;animation:nx32Float 4s ease-in-out infinite}'+
 '#tab-chat .nx32-orb:before,#tab-chat .nx32-orb:after{content:"";position:absolute;inset:-5px;border:1px solid #bda4ff88;border-radius:50%;transform:rotateX(68deg) rotateZ(-24deg);box-shadow:0 0 12px #8b5cf655}'+
 '#tab-chat .nx32-orb:after{inset:-9px;border-color:#38bdf866;transform:rotateY(68deg) rotateZ(35deg);animation:nx32Orbit 7s linear infinite}'+
 '@keyframes nx32Float{50%{transform:translateY(-3px) rotateY(12deg);filter:brightness(1.15)}}@keyframes nx32Orbit{to{transform:rotateY(68deg) rotateZ(395deg)}}'+
 '#tab-chat .nx31-brand{min-width:0;flex:1}#tab-chat .nx31-brand b{display:block;font-size:.91rem;letter-spacing:1px;background:linear-gradient(90deg,#fff,#d8b4fe,#93c5fd);-webkit-background-clip:text;background-clip:text;color:transparent}#tab-chat .nx31-brand small{display:block;color:#b8abc9;font-size:.66rem;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#tab-chat .nx31-head-btn{width:38px;height:38px;flex:0 0 38px;border:1px solid #58447a;background:linear-gradient(145deg,#25183c,#11182a);color:#f5efff;border-radius:13px;font-size:1.05rem;display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 12px #0005;transition:transform .18s,border-color .18s,box-shadow .18s}#tab-chat .nx31-head-btn:active{transform:scale(.92)}'+
 '#tab-chat .nx31-chat-tools{display:none;position:absolute;right:9px;top:64px;z-index:110;width:min(270px,calc(100vw - 28px));padding:10px;border:1px solid #674b91;border-radius:17px;background:rgba(15,11,27,.97);box-shadow:0 18px 44px #000c;gap:6px;backdrop-filter:blur(18px)}#tab-chat .nx31-chat-tools.open{display:grid}'+
 '#tab-chat .nx31-tool-item{width:100%;text-align:left;padding:11px;border-radius:11px;border:1px solid #382a50;background:linear-gradient(110deg,#21172f,#111827);color:#f5efff;font-size:.78rem}'+
 '#tab-chat .nx31-search{display:none;position:relative;z-index:2;padding:9px 10px;border:1px solid #4a3867;border-radius:14px;background:rgba(17,14,29,.94);box-shadow:0 6px 18px #0005}#tab-chat .nx31-search.open{display:block}#tab-chat .nx31-search input{background:#090812;border-color:#493665;border-radius:10px;color:#fff}'+
 '#tab-chat .nx31-chat-body{position:relative;z-index:1;display:flex;flex:1;min-height:0;flex-direction:column;gap:9px;overflow:hidden;padding-top:5px}'+
 '#tab-chat .chat-bar-mini{border:1px solid #3b2d55;border-radius:13px;background:rgba(17,14,29,.88);padding:8px 10px;box-shadow:inset 0 1px #ffffff0b}'+
 '#tab-chat .chat-box{padding:9px 4px 14px;gap:15px;scroll-behavior:smooth;overscroll-behavior:contain}'+
 '#tab-chat .msg-wrap{max-width:96%;gap:6px;animation:nx32MessageIn .24s ease-out both}#tab-chat .msg-wrap.user{align-items:flex-end}#tab-chat .msg-wrap.ai{align-items:flex-start}'+
 '@keyframes nx32MessageIn{from{opacity:0;transform:translateY(7px) scale(.99)}to{opacity:1;transform:translateY(0) scale(1)}}'+
 '#tab-chat .msg{font-size:.91rem;line-height:1.62;letter-spacing:.05px;box-shadow:0 7px 20px #0003}'+
 '#tab-chat .msg.user{background:linear-gradient(135deg,#7544c5 0%,#493b91 52%,#26366d 100%);border:1px solid #a78bfa88;border-radius:19px 19px 5px 19px;color:#fff;padding:11px 14px;box-shadow:0 8px 22px #41227a55,inset 0 1px #ffffff25}'+
 '#tab-chat .msg.ai{background:linear-gradient(145deg,rgba(27,23,42,.98),rgba(15,21,35,.98));border:1px solid #51406b;border-radius:5px 19px 19px 19px;color:#f3efff;padding:12px 13px;box-shadow:0 8px 24px #0005,inset 0 1px #ffffff0c}'+
 '#tab-chat .msg.ai h4{color:#c4a7ff}#tab-chat .msg.ai pre{background:#080811;border:1px solid #493766;border-radius:12px}#tab-chat .msg.ai code{background:#302447;color:#d8b4fe;border-radius:5px}'+
 '#tab-chat .msg-actions{gap:6px;margin-top:2px}#tab-chat .mini-btn{border-color:#493765;background:rgba(27,21,42,.94);color:#cfc4e3;border-radius:9px;padding:5px 9px}'+
 '#tab-chat .input-row{position:relative;border:1px solid #8060aa;border-radius:23px;background:linear-gradient(145deg,rgba(32,24,49,.98),rgba(13,20,34,.98));box-shadow:0 8px 28px #0008,0 0 0 1px #a78bfa16,inset 0 1px #ffffff14;padding:8px 10px;gap:8px;align-items:flex-end}'+
 '#tab-chat .input-row:focus-within{border-color:#c4a7ff;box-shadow:0 8px 28px #0008,0 0 0 3px #8b5cf633}'+
 '#tab-chat .input-row textarea{color:#fff!important;background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;padding:8px 5px!important;line-height:1.5;min-height:40px;max-height:124px;font-size:.92rem}#tab-chat .input-row textarea::placeholder{color:#a99dbb}'+
 '#tab-chat .input-row button{border-radius:14px;min-height:40px}#tab-chat .attach-bar{border:1px solid #6d5293;border-radius:13px;background:rgba(22,16,36,.97);padding:8px}#tab-chat .attach-chip{border-color:#584276;background:#171326;border-radius:10px}'+
 '#tab-chat .plus-menu{border:1px solid #594276;border-radius:16px;background:rgba(17,13,29,.97);box-shadow:0 10px 28px #0007}#tab-chat .plus-item{border-radius:12px;border-color:#493663;background:linear-gradient(135deg,#251a38,#111a2a);padding:12px 8px}'+
 '#tab-chat .nx31-live-strip{border:1px solid #5a4380;border-radius:14px;padding:9px 11px;background:linear-gradient(110deg,#201333,#101c30);box-shadow:0 5px 18px #0005}'+
 '#tab-chat .nx31-hidden{display:none!important}'+
 '@media(max-width:380px){#tab-chat .nx31-chat-head{padding:9px;gap:6px}#tab-chat .nx31-head-btn{width:34px;height:34px;flex-basis:34px}#tab-chat .nx32-orb{width:38px;height:38px;flex-basis:38px}#tab-chat .msg{font-size:.87rem}}'+
 '@media(prefers-reduced-motion:reduce){#tab-chat:before,#tab-chat .nx32-orb,#tab-chat .nx32-orb:after,#tab-chat .msg-wrap{animation:none!important;scroll-behavior:auto!important}}';

 s.textContent +=
 'main{min-height:0!important;overflow:hidden!important}'+
 '#tab-chat.nx32-fullscreen{position:relative!important;inset:auto!important;z-index:1!important;width:100%!important;height:100%!important;min-height:0!important;max-height:100%!important;flex:1 1 0!important;align-self:stretch!important;margin:0!important;padding:7px 8px 8px!important;overflow:hidden!important;background:radial-gradient(ellipse at 50% -12%,rgba(123,67,221,.30),transparent 48%),linear-gradient(160deg,#090711,#0b0b16 58%,#080a12)!important}'+
 '#tab-chat.nx32-fullscreen .nx31-chat-head{flex:0 0 auto;margin-bottom:7px}'+
 '#tab-chat.nx32-fullscreen .nx31-chat-body{width:100%;max-width:1000px;margin:0 auto;flex:1 1 auto;min-height:0;overflow:hidden}'+
 '#tab-chat.nx32-fullscreen .nx31-chat-body>.chat-bar-mini{flex:0 0 auto;max-height:104px;overflow:auto;padding:5px 7px;align-items:center;gap:6px;overscroll-behavior:contain}'+
 '#tab-chat.nx32-fullscreen .nx31-chat-body>.chat-box{flex:1 1 auto;min-height:0;width:100%;max-width:960px;margin:0 auto;padding:10px clamp(4px,2vw,18px) 14px;overflow-y:auto;overscroll-behavior:contain}'+
 '#tab-chat.nx32-fullscreen .nx31-chat-body>.input-row{flex:0 0 auto;width:100%;max-width:960px;margin:0 auto 2px}'+
 '#tab-chat.nx32-fullscreen .msg-wrap.user{width:100%;max-width:100%;align-self:stretch;align-items:flex-end}'+
 '#tab-chat.nx32-fullscreen .msg.user{max-width:min(88%,760px);margin-left:auto;overflow-wrap:anywhere}'+
 '#tab-chat.nx32-fullscreen .msg-wrap.ai{width:100%;max-width:100%;align-self:stretch;align-items:flex-start}'+
 '#tab-chat.nx32-fullscreen .msg.ai{width:100%;max-width:100%;overflow-wrap:anywhere}'+
 '#tab-chat.nx32-fullscreen .nx32-back{width:34px;height:38px;flex:0 0 34px;font-size:1.35rem}'+
 '@media(min-width:760px){#tab-chat.nx32-fullscreen{padding-left:clamp(18px,4vw,48px)!important;padding-right:clamp(18px,4vw,48px)!important}}'+
 '@media(max-height:560px){#tab-chat.nx32-fullscreen .nx31-chat-body>.chat-bar-mini{max-height:66px}#tab-chat.nx32-fullscreen .nx31-chat-head{padding:6px 9px}#tab-chat.nx32-fullscreen .nx32-orb{width:34px;height:34px;flex-basis:34px}}';

 s.textContent +=
 'body{background:#070411!important;color:#f7f0ff}header{background:rgba(7,4,17,.96)!important;border-color:#352052!important}main{background:radial-gradient(ellipse at 95% 50%,rgba(103,45,185,.15),transparent 45%),linear-gradient(160deg,#080511,#0d061c 65%,#080411)!important}'+
 '#tab-home.nx34-home{gap:14px!important;padding:4px 0 12px!important;overflow-y:auto!important;background:radial-gradient(ellipse at 90% 72%,rgba(111,34,209,.24),transparent 45%),linear-gradient(160deg,#080511,#100622 65%,#080411)!important}'+
 '.nx34-home-head{display:flex;align-items:center;gap:9px;padding:9px 3px 12px}.nx34-icon-btn{width:38px;height:38px;border-radius:12px;border:1px solid #53377b;background:#160d27;color:#f5eaff;font-size:1.25rem}.nx34-brandmark{display:flex;align-items:center;gap:9px;flex:1;min-width:0}.nx34-logo{width:42px;height:42px;display:grid;place-items:center;border-radius:50%;font-size:1.8rem;color:#c084fc;background:radial-gradient(circle,#6d28d9,#160b2b 68%);box-shadow:0 0 20px #8b5cf688}.nx34-brandmark b{display:block;font-size:.94rem;letter-spacing:.5px}.nx34-brandmark small{display:block;color:#c4b5d9;font-size:.68rem}.nx34-pro{border:1px solid #6b4a1c;background:linear-gradient(135deg,#38220a,#160f16);color:#ffd36b;border-radius:99px;padding:8px 11px;font-weight:800}'+
 '.nx34-newchat{display:flex;align-items:center;gap:12px;text-align:left;width:100%;padding:13px;border:1px solid #40216b;border-radius:22px;background:linear-gradient(120deg,#1b0d38,#160b2b);color:#fff;box-shadow:0 10px 28px #0006}.nx34-bot{width:64px;height:64px;display:grid;place-items:center;border-radius:50%;font-size:2rem;background:radial-gradient(circle,#43308d,#12102c);border:1px solid #7351bc}.nx34-newchat span:nth-child(2){flex:1}.nx34-newchat b{display:block;font-size:1.05rem}.nx34-newchat small{display:block;color:#c9b4e7;font-size:.75rem;margin-top:4px}.nx34-newchat strong{width:48px;height:48px;border-radius:15px;display:grid;place-items:center;background:#6900e8;box-shadow:0 0 22px #7900ff88;font-size:1.8rem}.nx34-home-welcome{display:flex;align-items:flex-start;gap:10px;padding:12px 4px}.nx34-welcome-avatar{width:43px;height:43px;flex:0 0 43px;border-radius:50%;display:grid;place-items:center;background:#1b1040;border:1px solid #7045ba;font-size:1.45rem}.nx34-home-welcome b{font-size:.94rem}.nx34-home-welcome p{color:#c7b6dc;font-size:.78rem;margin-top:4px;line-height:1.5}.nx34-home-actions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.nx34-home-actions button{min-width:0;border:1px solid #382052;background:#180d2c;color:#e8d9ff;border-radius:13px;padding:11px 3px;font-size:1rem}.nx34-home-actions span{display:block;font-size:.62rem;margin-top:4px}.nx34-home-section{display:flex;flex-direction:column;gap:10px;padding:4px}.nx34-home-section>b{font-size:.85rem;color:#e9d5ff}.nx34-home .nx-home-tile{background:linear-gradient(145deg,#1b1030,#100d20)!important;border-color:#382253!important;box-shadow:0 7px 20px #0004}'+
 '#tab-chat.nx32-fullscreen{background:radial-gradient(ellipse at 90% 55%,rgba(115,32,202,.20),transparent 46%),radial-gradient(ellipse at 5% 90%,rgba(91,24,168,.16),transparent 35%),linear-gradient(160deg,#080411,#100622 60%,#080411)!important}'+
 '#tab-chat .nx31-chat-head{border-radius:18px;background:linear-gradient(120deg,#1b0d36,#100d24);border-color:#4d2b78}#tab-chat .nx32-orb{background:radial-gradient(circle at 35% 30%,#fff 0 4%,#d8b4fe 10%,#8b2cf5 30%,#2b1457 65%,#080411 80%)}'+
 'body.nx34-hide-global-header>header{display:none!important}#tab-chat .nx31-chat-body>.chat-bar-mini{display:none!important}#tab-chat .nx31-chat-body>.chat-bar-mini.nx34-tools-visible{display:flex!important;flex-wrap:wrap!important;max-height:130px!important;overflow:auto!important}#tab-chat .nx31-chat-body{gap:8px!important}'+
 '#tab-chat .input-row{display:flex!important;border-radius:28px!important;border:1px solid #7138c6!important;background:linear-gradient(120deg,#170d2d,#100a20)!important;padding:7px 9px!important;box-shadow:0 0 18px #6800c633!important;align-items:center!important;gap:7px!important}'+
 '#tab-chat .input-row button:first-child{order:0!important;border:0!important;background:transparent!important;font-size:1.12rem;padding:7px!important}#tab-chat .input-row textarea{order:1!important;flex:1!important;min-width:0!important}#tab-chat .input-row #micBtn{order:2!important;border:0!important;background:transparent!important;font-size:1.15rem;padding:7px!important}#tab-chat .input-row #sendBtn{order:3!important;width:46px;height:46px;flex:0 0 46px;border-radius:50%!important;background:linear-gradient(135deg,#8b00ff,#4c00c8)!important;box-shadow:0 0 18px #8700ff88!important;font-size:1.25rem}'+
 '#tab-chat .nx34-quick-actions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;flex:0 0 auto;padding:2px 0 4px}#tab-chat .nx34-quick-actions button{min-width:0;border:1px solid #382052;background:linear-gradient(135deg,#1c0d35,#100b20);color:#d9c4f5;border-radius:99px;padding:10px 3px;font-size:.68rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#tab-chat .nx31-chat-body>.chat-box{flex:1 1 0!important;min-height:80px!important}#tab-chat .msg.user{background:linear-gradient(135deg,#7200dc,#4b13ad)!important;border-color:#8c4de6!important;border-radius:19px 19px 5px 19px!important}#tab-chat .msg.ai{background:linear-gradient(145deg,#211039,#160d28)!important;border-color:#4a2d6b!important;border-radius:5px 19px 19px 19px!important}';

 document.head.appendChild(s);
}
function relocateLiveCall(){var card=$('liveCallCard'),target=$('tab-livecenter');if(!card||!target)return false;if(card.parentNode!==target){card.style.margin='0';card.style.width='100%';card.style.maxWidth='none';target.insertBefore(card,target.firstChild);}return true;}
function init(){
 var root=$('tab-chat');if(!root||$('nx31ChatHead'))return;style();root.classList.add('nx32-fullscreen');
 var old=Array.from(root.children),head=make('div','nx31-chat-head');head.id='nx31ChatHead';
 var backBtn=make('button','nx31-head-btn nx32-back','‹');backBtn.type='button';backBtn.title='হোমে ফিরুন';backBtn.setAttribute('aria-label','হোমে ফিরুন');backBtn.onclick=function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('home');else if(window.navTo)window.navTo('home');};
 var orb=make('div','nx32-orb');orb.setAttribute('aria-hidden','true');
 var brand=make('div','nx31-brand');brand.innerHTML='<b>✦ DARK NEXUS AI</b><small id="nx31ThreadLabel">আপনার AI কথোপকথন</small>';
 var newBtn=make('button','nx31-head-btn','＋');newBtn.type='button';newBtn.title='নতুন চ্যাট';newBtn.setAttribute('aria-label','নতুন চ্যাট');newBtn.onclick=function(){if(window.createNewThread)window.createNewThread();};
 var searchBtn=make('button','nx31-head-btn','⌕');searchBtn.type='button';searchBtn.title='এই চ্যাটে খুঁজুন';searchBtn.setAttribute('aria-label','চ্যাটে খুঁজুন');
 var menuBtn=make('button','nx31-head-btn','⋮');menuBtn.type='button';menuBtn.title='Chat Menu';menuBtn.setAttribute('aria-label','চ্যাট মেনু');
 head.append(backBtn,orb,brand,newBtn,searchBtn,menuBtn);
 var search=make('div','nx31-search');search.id='nx31SearchBox';var inp=document.createElement('input');inp.type='search';inp.placeholder='এই কথোপকথনে খুঁজুন…';inp.setAttribute('aria-label','কথোপকথনে খুঁজুন');var count=make('small','nx32-search-count','');count.style.cssText='display:block;color:#bbaed0;font-size:.68rem;margin-top:5px';search.append(inp,count);
 var tools=make('div','nx31-chat-tools');tools.id='nx31ChatTools';var body=make('div','nx31-chat-body');body.id='nx31ChatBody';
 old.forEach(function(n){body.appendChild(n);});root.style.position='relative';root.append(head,search,tools,body);
 // v34.1 recovery: explicitly restore the original chat engine controls after the visual shell wraps them.
 var chatBox=root.querySelector('#chatBox'),composerRow=root.querySelector('.input-row'),attachBar=root.querySelector('#attachBar'),limit=root.querySelector('#limitBanner');
 body.style.cssText='position:relative;z-index:1;display:flex;flex:1 1 0;min-height:0;height:0;flex-direction:column;gap:8px;overflow:hidden;padding-top:5px;width:100%;';
 if(chatBox){chatBox.style.display='flex';chatBox.style.flex='1 1 0';chatBox.style.minHeight='0';chatBox.style.height='0';chatBox.style.width='100%';chatBox.style.overflowY='auto';}
 if(limit){limit.style.flex='0 0 auto';}
 if(attachBar){attachBar.style.flex='0 0 auto';}
 if(composerRow){composerRow.style.display='flex';composerRow.style.flex='0 0 auto';composerRow.style.width='100%';composerRow.style.minHeight='54px';composerRow.style.visibility='visible';composerRow.style.opacity='1';}
 function item(label,fn){var b=make('button','nx31-tool-item',label);b.type='button';b.onclick=function(){tools.classList.remove('open');fn();};tools.appendChild(b);}
 item('＋ নতুন কথোপকথন',function(){if(window.createNewThread)window.createNewThread();});
 item('🗂️ সব কথোপকথন / History',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('history');else if(window.toggleDrawer)window.toggleDrawer();});
 item('⚙️ AI Model ও Persona',function(){var bar=root.querySelector('.chat-bar-mini');if(bar){bar.classList.toggle('nx34-tools-visible');if(bar.classList.contains('nx34-tools-visible'))bar.scrollIntoView({behavior:'smooth',block:'nearest'});}});
 item('🧠 Blueprint চালু / বন্ধ',function(){var c=$('chatBlueprintChk');if(c){c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}));}});
 item('🌐 Web Search চালু / বন্ধ',function(){var c=$('webSearchChk');if(c){c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}));}});
 item('🎙️ Live Call Center',function(){if(window.nxUltimateNavigate)window.nxUltimateNavigate('voice');});
 item('🧹 বর্তমান চ্যাট পরিষ্কার',function(){if(window.clearCurrentChat)window.clearCurrentChat();else if(window.clearCurrentThread)window.clearCurrentThread();else if(window.getCurrentThread&&window.saveThreads){var cur=window.getCurrentThread(),all=window.getThreads(),target=all.find(function(x){return x.id===cur.id;});if(target&&confirm('বর্তমান কথোপকথনের মেসেজ মুছবেন?')){target.messages=[];window.saveThreads(all);window.renderChatHistory&&window.renderChatHistory();}}});
 searchBtn.onclick=function(){search.classList.toggle('open');if(search.classList.contains('open'))inp.focus();};
 menuBtn.onclick=function(){tools.classList.toggle('open');};
 function runSearch(){var q=inp.value.trim().toLowerCase(),msgs=root.querySelectorAll('.msg-wrap'),shown=0;msgs.forEach(function(m){var hit=!q||m.textContent.toLowerCase().includes(q);m.classList.toggle('nx31-hidden',!hit);if(hit)shown++;});count.textContent=q?'মিলেছে: '+shown+'টি মেসেজ':'';}
 inp.oninput=runSearch;
 document.addEventListener('click',function(e){if(!tools.contains(e.target)&&!menuBtn.contains(e.target))tools.classList.remove('open');});
 // Guard against later CSS/layout mutations hiding the composer or message list.
 function ensureChatControls(){var cb=$('chatBox'),ir=root.querySelector('.input-row'),bb=root.querySelector('.chat-box');if(bb){bb.style.display='flex';bb.style.flex='1 1 0';bb.style.minHeight='0';}if(ir){ir.style.display='flex';ir.style.flex='0 0 auto';ir.style.visibility='visible';}if(cb&&cb.children.length===0&&window.renderChatHistory)window.renderChatHistory();}
 ensureChatControls();setTimeout(ensureChatControls,250);setTimeout(ensureChatControls,900);
 var composer=root.querySelector('.input-row textarea');
 if(composer){composer.addEventListener('input',function(){this.style.height='auto';this.style.height=Math.min(this.scrollHeight,124)+'px';});composer.addEventListener('focus',function(){var cb=root.querySelector('.chat-box');if(cb&&cb.scrollHeight-cb.scrollTop-cb.clientHeight<120)cb.scrollTop=cb.scrollHeight;});}
 var quick=make('div','nx34-quick-actions');quick.innerHTML='<button type="button" data-q="image">📷 Image</button><button type="button" data-q="video">🎧 Video</button><button type="button" data-q="file">📄 File</button><button type="button" data-q="search">⌕ Search</button>';quick.querySelector('[data-q="image"]').onclick=function(){var x=$('chatImgInput');if(x)x.click();};quick.querySelector('[data-q="video"]').onclick=function(){var x=$('chatVidInput');if(x)x.click();};quick.querySelector('[data-q="file"]').onclick=function(){var x=$('chatFileInput');if(x)x.click();};quick.querySelector('[data-q="search"]').onclick=function(){var b=$('nx31SearchBox');if(b){b.classList.add('open');var i=b.querySelector('input');if(i)i.focus();}};var inputRow=root.querySelector('.input-row');if(inputRow&&inputRow.parentNode)inputRow.parentNode.insertBefore(quick,inputRow.nextSibling);
 var thread=window.getCurrentThread?window.getCurrentThread():null;if(thread&&thread.title)$('nx31ThreadLabel').textContent=thread.title;
 var observer=new MutationObserver(function(){var t=window.getCurrentThread?window.getCurrentThread():null;if(t&&$('nx31ThreadLabel'))$('nx31ThreadLabel').textContent=t.title||'আপনার AI কথোপকথন';if(inp.value)runSearch();});
 observer.observe(body,{childList:true,subtree:true});
 function syncShellHeader(){var home=$('tab-home'),chat=$('tab-chat');document.body.classList.toggle('nx34-hide-global-header',!!((home&&home.classList.contains('active'))||(chat&&chat.classList.contains('active'))));}
 syncShellHeader();var shellObserver=new MutationObserver(syncShellHeader);var main=document.querySelector('main');if(main)shellObserver.observe(main,{subtree:true,attributes:true,attributeFilter:['class']});
 relocateLiveCall();
 var liveMoveObserver=new MutationObserver(function(){if(relocateLiveCall())liveMoveObserver.disconnect();});
 liveMoveObserver.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();