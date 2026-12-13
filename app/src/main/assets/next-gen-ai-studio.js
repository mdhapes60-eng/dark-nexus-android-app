/* DARK NEXUS AI v29.0 — Next Gen AI Studio module registry. */
(function(){
 const modules=[
  {id:'agent',name:'Autonomous AI Agent',icon:'🧠',status:'ভিত্তি আছে',detail:'লোকাল task queue, checkpoint, activity log ও knowledge note আছে; নিরাপদ online worker পরের ধাপ।',target:'autonomy'},
  {id:'coding',name:'AI Coding Engineer',icon:'💻',status:'পরিকল্পনায়',detail:'কোড লেখা, error diagnosis, patch ও test workflow তৈরি হবে।'},
  {id:'apk',name:'App & APK Studio 2.0',icon:'📦',status:'বিদ্যমান ভিত্তি',detail:'বর্তমান APK ও project builder আছে; mobile-first workflow উন্নত করা হবে।',target:'apk'},
  {id:'game',name:'Game Development AI',icon:'🎮',status:'বিদ্যমান ভিত্তি',detail:'Game/Web builder ও Godot workspace আছে; AI-assisted design/mission workflow বাকি।',target:'builder'},
  {id:'video',name:'AI Video Production',icon:'🎬',status:'আংশিক ভিত্তি',detail:'Script ও content planning আছে; scene, voiceover ও export pipeline বাকি।',target:'content'},
  {id:'image',name:'Advanced Image Studio',icon:'🎨',status:'আংশিক ভিত্তি',detail:'Photo editor foundation আছে; generation ও advanced editing integration বাকি।'},
  {id:'research',name:'Deep Web Research',icon:'🌐',status:'পরিকল্পনায়',detail:'উৎস-সহ গবেষণা, তুলনা ও report workflow তৈরি হবে।'},
  {id:'knowledge',name:'Permanent Knowledge System',icon:'📚',status:'ভিত্তি আছে',detail:'Local notes, chat history ও worker knowledge notes আছে; cross-project retrieval উন্নত হবে।',target:'notes'},
  {id:'social',name:'Social Media Manager',icon:'📣',status:'আংশিক ভিত্তি',detail:'Content draft আছে; calendar, analytics ও approval-based publishing বাকি।',target:'content'},
  {id:'brain',name:'Multi-AI Brain 2.0',icon:'🔀',status:'বিদ্যমান ভিত্তি',detail:'Groq, Gemini ও OpenRouter settings আছে; provider health ও fallback routing উন্নত হবে।',target:'settings'},
  {id:'phone',name:'Advanced Phone Assistant',icon:'📱',status:'পরিকল্পনায়',detail:'Screen understanding ও permission-based device actions নিরাপদভাবে তৈরি হবে।'},
  {id:'owner',name:'Owner Command Center 2.0',icon:'🛡️',status:'বিদ্যমান ভিত্তি',detail:'Admin/owner tools আছে; security, audit ও agent controls উন্নত হবে।',target:'apk'},
  {id:'navigation',name:'Premium Navigation & Chat History',icon:'🧭',status:'চালু',detail:'হোম → চ্যাট → মাইক/লাইভ কল → স্মৃতি → সেটিংস; ☰ History থেকে পুরোনো চ্যাটে ফিরে একই thread-এ কথা চালানো যায়।',target:'chat'}
 ];
 window.nxNextGenOpen=function(id){const m=modules.find(x=>x.id===id);if(!m)return;if(m.target){navTo(m.target);return;}alert(m.name+' এখনো সম্পূর্ণ কার্যকর করা হয়নি। এটি v29.0-এর কাজের তালিকায় আছে।');};
 window.nxNextGenRender=function(){const root=document.getElementById('nxNextGenGrid');if(!root)return;root.replaceChildren();modules.forEach(m=>{const card=document.createElement('div');card.className='card';card.style.padding='11px';const top=document.createElement('div');top.className='row';top.style.justifyContent='space-between';const title=document.createElement('b');title.textContent=m.icon+' '+m.name;const badge=document.createElement('span');badge.className='hint';badge.textContent=m.status;top.append(title,badge);const detail=document.createElement('div');detail.className='hint';detail.textContent=m.detail;const action=document.createElement('button');action.className='btn sec';action.textContent=m.target?'মডিউল খুলুন':'অগ্রগতি দেখুন';action.onclick=()=>nxNextGenOpen(m.id);card.append(top,detail,action);root.append(card);});};
 document.addEventListener('DOMContentLoaded',window.nxNextGenRender);
 const oldNav=window.navTo;
 if(typeof oldNav==='function')window.navTo=function(key){oldNav(key);if(key==='nextgen')window.nxNextGenRender();};
})();