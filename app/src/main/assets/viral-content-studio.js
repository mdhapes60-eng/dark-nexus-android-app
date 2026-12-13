/* DARK NEXUS v26 Viral Content Studio — user-triggered YouTube trend research and AI drafting. */
let nxStudioTrendCache=[];
function nxStudioStatus(msg){const el=document.getElementById('trendStatus');if(el)el.textContent=msg;}
async function nxStudioLoadTrends(){
 const cfg=typeof getCfg==='function'?getCfg():{},key=cfg.youtubeKey||'',cat=document.getElementById('trendCategory')?.value||'0',out=document.getElementById('trendResults');
 if(!key){nxStudioStatus('YouTube Data API v3 Key নেই। Settings-এ API Key যোগ করে আবার চেষ্টা করুন।');return;}
 if(out)out.replaceChildren();nxStudioStatus('⏳ বাংলাদেশ অঞ্চলের জনপ্রিয় ভিডিও সংগ্রহ হচ্ছে…');
 try{
  const u=new URL('https://www.googleapis.com/youtube/v3/videos');u.searchParams.set('part','snippet,statistics,contentDetails');u.searchParams.set('chart','mostPopular');u.searchParams.set('regionCode','BD');u.searchParams.set('maxResults','20');u.searchParams.set('key',key);if(cat!=='0')u.searchParams.set('videoCategoryId',cat);
  const res=await fetch(u.toString());const data=await res.json();if(!res.ok||data.error)throw new Error(data.error?.message||('HTTP '+res.status));
  nxStudioTrendCache=(data.items||[]).map(v=>({id:v.id,title:v.snippet?.title||'',channel:v.snippet?.channelTitle||'',views:Number(v.statistics?.viewCount||0),likes:Number(v.statistics?.likeCount||0),comments:Number(v.statistics?.commentCount||0),published:v.snippet?.publishedAt||'',description:(v.snippet?.description||'').slice(0,300),url:'https://www.youtube.com/watch?v='+v.id}));
  if(!out)return;out.replaceChildren();if(!nxStudioTrendCache.length){nxStudioStatus('এই ক্যাটাগরিতে কোনো ফল পাওয়া যায়নি।');return;}
  nxStudioTrendCache.forEach((v,i)=>{const card=document.createElement('div');card.className='card';card.style.padding='10px';const title=document.createElement('b');title.textContent=(i+1)+'. '+v.title;const meta=document.createElement('div');meta.className='hint';meta.textContent=v.channel+' · '+v.views.toLocaleString('en-US')+' views · '+v.likes.toLocaleString('en-US')+' likes';const link=document.createElement('a');link.href=v.url;link.target='_blank';link.rel='noopener';link.textContent='ভিডিও দেখুন';link.style.color='var(--primary)';const use=document.createElement('button');use.className='btn sec';use.textContent='এই ট্রেন্ড থেকে আইডিয়া';use.onclick=()=>{document.getElementById('studioNiche').value=v.title;document.getElementById('studioBrief').value='এই জনপ্রিয় ভিডিওর বিষয়/ধরন থেকে সম্পূর্ণ মৌলিক বাংলা কনটেন্ট আইডিয়া তৈরি করো। কপি করবে না। ভিডিও: '+v.title+' | চ্যানেল: '+v.channel+' | views: '+v.views;document.getElementById('studioBrief').scrollIntoView({behavior:'smooth'});};card.append(title,meta,link,use);out.appendChild(card);});
  nxStudioStatus('✅ '+nxStudioTrendCache.length+'টি জনপ্রিয় ভিডিও পাওয়া গেছে। এটি YouTube-এর mostPopular chart; সম্পূর্ণ সব প্ল্যাটফর্মের trend নয়।');
 }catch(e){nxStudioStatus('❌ Trend research ব্যর্থ: '+String(e.message||e));}
}
async function nxStudioGenerate(){
 const niche=(document.getElementById('studioNiche')?.value||'').trim(),brief=(document.getElementById('studioBrief')?.value||'').trim(),out=document.getElementById('studioOutput'),btn=document.querySelector('#tab-content button[onclick="nxStudioGenerate()"]');
 if(!niche&&!brief){alert('বিষয় বা ভিডিওর ধারণা লিখুন।');return;}if(typeof callAIOnce!=='function'){out.textContent='AI text engine পাওয়া যায়নি। আগে API Key সেট করুন।';return;}
 btn.disabled=true;out.textContent='⏳ মৌলিক কনটেন্ট পরিকল্পনা তৈরি হচ্ছে…';
 try{
  const trends=nxStudioTrendCache.slice(0,10).map((x,i)=>(i+1)+'. '+x.title+' ('+x.views+' views)').join('\n');
  const prompt='বাংলাদেশি দর্শকদের জন্য একটি মৌলিক short-form video content pack তৈরি করো।\nবিষয়: '+niche+'\nবিস্তারিত: '+brief+'\nসাম্প্রতিক YouTube popular-chart signal (শুধু inspiration, কপি নয়):\n'+trends+'\n\nআউটপুট বাংলায়: 1) 3টি শক্তিশালী hook 2) 30-45 sec script with scene/voice cues 3) caption 4) 8-12 relevant hashtags 5) thumbnail text + visual prompt 6) audience ও posting test idea. কোনো ভুয়া trend/stat বা viral guarantee দেবে না; copyrighted content/creator-এর লেখা কপি করবে না।';
  const result=await callAIOnce([{role:'user',content:prompt}],'You are DARK NEXUS Viral Content Strategist. Produce original Bengali content with actionable structure. Do not promise virality.');
  out.textContent=result||'AI কোনো ফল দেয়নি।';const cp=document.getElementById('studioCopyBtn');if(cp)cp.style.display='inline-flex';
 }catch(e){out.textContent='❌ '+String(e.message||e);}finally{btn.disabled=false;}
}
function nxStudioCopy(){const t=document.getElementById('studioOutput')?.textContent||'';if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>alert('কপি হয়েছে।')).catch(()=>alert('কপি করা যায়নি।'));else if(window.AndroidBridge?.saveTextToDownloads)window.AndroidBridge.saveTextToDownloads('dark-nexus-content-draft.txt',t,'text/plain');}
