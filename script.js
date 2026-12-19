const $=s=>document.querySelector(s),L=k=>JSON.parse(localStorage.getItem('yg14_'+k)||'null'),S=(k,v)=>localStorage.setItem('yg14_'+k,JSON.stringify(v));
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
let users=L('u')||[],posts=L('p')||[],bm=L('b')||{},ban=L('ban')||[],reps=L('reports')||[],pays=L('pay')||[];
let me,route='home',tgt,ex='',reg=false,open,edit=false,draft='',plan='monthly',pay=false,mn,exp=new Set(),cm={imgs:[],reply:'all'};
if(!users.some(u=>u.username==='admin'))users.push({username:'admin',password:'admin1234',name:'ادمین ایگرگ',bio:'مدیر ایگرگ',avatar:'',following:[],followers:[],isAdmin:true,verified:true,premium:false,joined:Date.now()});
const save=()=>{try{S('u',users);S('p',posts);S('b',bm);S('ban',ban);S('reports',reps);S('pay',pays)}catch(e){toast('حافظه مرورگر پر شده؛ عکس کمتر بذار یا پست‌های قدیمی رو پاک کن.')}};
const PLANS={monthly:{n:'ماهانه',p:49000,d:30},yearly:{n:'سالانه',p:390000,d:365}};
users.forEach(u=>{if(u.premium&&u.premiumUntil&&u.premiumUntil<Date.now())u.premium=false});
save();
const U=n=>users.find(u=>u.username===n),max=()=>me.premium?5000:1250,money=n=>fa(n.toLocaleString('en-US'))+' تومان',day=t=>new Date(t).toLocaleDateString('fa-IR');
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)};
const tm=t=>{const d=(Date.now()-new Date(t))/1e3;return d<60?'الان':d<3600?fa(~~(d/60))+' دقیقه':d<86400?fa(~~(d/3600))+' ساعت':fa(~~(d/86400))+' روز'};
const tags=s=>s.replace(/#([\u0600-\u06FF\w]+)/g,'<a class="tag" data-a="tag" data-i="$1">#$1</a>').replace(/@(\w+)/g,(m,n)=>U(n)?`<a class="tag" data-a="user" data-i="${n}">@${n}</a>`:m);
const av=(n,c='')=>{const u=U(n);if(!u)return`<span class="av ${c}">?</span>`;const h=[...n].reduce((a,x)=>a+x.charCodeAt(0),0)*47%360;return`<span class="av ${c} ${u.premium?'pr':u.verified?'vr':''}" style="background:${u.avatar?'none':`hsl(${h} 50% 40%)`}">${u.avatar?`<img src="${u.avatar}" alt="">`:esc(u.name[0]||'?')}</span>`};
const bd=n=>{const u=U(n)||{};return(u.isAdmin?'<i class="bi bi-shield-fill-check b-a" title="ادمین"></i>':'')+(u.verified?'<i class="bi bi-patch-check-fill b-v" title="تأییدشده"></i>':'')+(u.premium?'<i class="bi bi-star-fill b-g" title="پرمیوم"></i>':'')};
const dt=t=>new Date(t).toLocaleString('fa-IR',{dateStyle:'short',timeStyle:'short'});
const prof=u=>posts.filter(p=>p.username===u.username||(p.reposts||[]).includes(u.username)).sort((a,b)=>(b.id===u.pin)-(a.id===u.pin));
const canR=p=>{const u=U(p.username)||{};return p.username===me.username||!p.reply||p.reply==='all'||(p.reply==='follow'&&(u.following||[]).includes(me.username))||(p.reply==='mention'&&p.text.includes('@'+me.username))};
const qb=id=>{const q=posts.find(x=>x.id===id);if(!q)return'<div class="qb mut">این پست حذف شده.</div>';return`<div class="qb">${av(q.username,'sm')}<div><b>${esc((U(q.username)||{}).name||q.username)}</b> <span class="mut">@${q.username}</span><br>${esc(q.text.slice(0,200))}</div></div>`};
const poll=p=>{const o=p.poll,end=Date.now()>o.end,tot=o.o.reduce((a,x)=>a+x.v.length,0),voted=o.o.some(x=>x.v.includes(me.username)),pc=x=>tot?Math.round(x.v.length/tot*100):0;
return`<div class="pl">${o.o.map((x,k)=>end||voted?`<div class="po"><i style="width:${pc(x)}%"></i><span>${esc(x.t)}${x.v.includes(me.username)?' ✓':''}</span><b>${fa(pc(x))}٪</b></div>`:`<button class="po" data-a="vote" data-i="${p.id}" data-k="${k}"><span>${esc(x.t)}</span></button>`).join('')}<span class="mut">${fa(tot)} رأی · ${end?'پایان‌یافته':'تا '+dt(o.end)}</span></div>`};
const ring=()=>{const n=draft.length,m=max(),r=n/m;return`<svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="10" fill="none" stroke="var(--bd)" stroke-width="3"/><circle cx="13" cy="13" r="10" fill="none" stroke="${r>=1?'var(--rd)':r>.9?'var(--gd)':'var(--ac)'}" stroke-width="3" stroke-dasharray="${Math.min(1,r)*62.8} 62.8" transform="rotate(-90 13 13)"/></svg>${r>.9?`<span class="mut">${fa(m-n)}</span>`:''}`};
const ok=()=>draft.trim()||cm.imgs.length||(cm.poll&&cm.poll.o.filter(x=>x.trim()).length>1);
const EMO=['😀','😂','🥹','😍','🤔','😎','😭','🙏','👍','👏','🔥','💯','🎉','❤️','✨','🌹','☕','🌙','😅','🤝','👀','😴','🤩','😡'];
const composeHTML=()=>{const left=3-(me.plog||[]).filter(x=>Date.now()-x<864e5).length;
return`<div class="compose">${av(me.username)}<div>${cm.q?`<div class="qrow">${qb(cm.q)}<button data-a="rq" class="sm">حذف نقل‌قول</button></div>`:''}<textarea id="tx" placeholder="چه خبر؟ از #هشتگ و @منشن استفاده کن" maxlength="${max()}">${esc(draft)}</textarea>
${cm.imgs.length?`<div class="ig g${cm.imgs.length}">${cm.imgs.map((s,i)=>`<div class="im"><img src="${s}" alt=""><button data-a="rmi" data-i="${i}" aria-label="حذف عکس"><i class="bi bi-x-lg"></i></button></div>`).join('')}</div>`:''}
${cm.poll?`<div class="pl">${cm.poll.o.map((o,i)=>`<input data-po="${i}" value="${esc(o)}" placeholder="گزینه ${fa(i+1)}" maxlength="40">`).join('')}<div class="tb">${cm.poll.o.length<4?'<button class="sm" data-a="po+">+ گزینه</button>':''}<select id="pd">${[[60,'۱ ساعت'],[1440,'۱ روز'],[10080,'۷ روز']].map(([v,n])=>`<option value="${v}" ${cm.poll.d===v?'selected':''}>${n}</option>`).join('')}</select><button class="sm" data-a="tgP">حذف نظرسنجی</button></div></div>`:''}
${cm.emo?`<div class="emo">${EMO.map(x=>`<button data-a="emo" data-i="${x}">${x}</button>`).join('')}</div>`:''}
${cm.sc?`<input type="datetime-local" id="sc" value="${cm.sched||''}">`:''}
<div class="rr"><i class="bi bi-globe2"></i><select id="rs">${[['all','همه می‌تونن جواب بدن'],['follow','فقط کسایی که دنبال می‌کنم'],['mention','فقط منشن‌شده‌ها']].map(([v,n])=>`<option value="${v}" ${cm.reply===v?'selected':''}>${n}</option>`).join('')}</select></div>
<div class="cf"><div class="tb"><label class="ib" title="عکس (تا ۴ تا)"><i class="bi bi-image"></i><input id="im" type="file" accept="image/*" multiple hidden></label><button class="ib" data-a="tgE" title="ایموجی"><i class="bi bi-emoji-smile"></i></button><button class="ib" data-a="tgP" title="نظرسنجی"><i class="bi bi-bar-chart-line"></i></button><button class="ib" data-a="tgS" title="زمان‌بندی"><i class="bi bi-calendar-event"></i></button></div><div class="tb"><span id="cc" class="rg">${ring()}</span>${me.premium||me.isAdmin?'':`<span class="mut">${fa(Math.max(0,left))} از ۳ پست امروز</span>`}<button class="btn" id="pbtn" data-a="post" ${ok()?'':'disabled'}>${cm.sc&&cm.sched?'زمان‌بندی':'پست'}</button></div></div></div></div>`};
const post=p=>{const l=p.likes.includes(me.username),b=(bm[me.username]||[]).includes(p.id),rt=(p.reposts||[]).includes(me.username),own=p.username===me.username,u=U(p.username)||{},long=p.text.length>500&&!exp.has(p.id);
const menu=mn===p.id?`<div class="mn"><button data-a="qt" data-i="${p.id}"><i class="bi bi-quote"></i>نقل‌قول</button>${own?`<button data-a="pin" data-i="${p.id}"><i class="bi bi-pin-angle"></i>${u.pin===p.id?'برداشتن سنجاق':'سنجاق به پروفایل'}</button>`:''}${own||me.isAdmin?`<button class="rd" data-a="del" data-i="${p.id}"><i class="bi bi-trash"></i>حذف</button>`:''}${own?'':`<button class="rd" data-a="rep" data-i="${p.id}"><i class="bi bi-flag"></i>گزارش</button>`}</div>`:'';
const cmt=open===p.id?`<div class="cm">${p.comments.map(c=>`<div><b>${esc((U(c.username)||{}).name||c.username)}</b> <span class="mut">${tm(c.time)}</span><br>${esc(c.text)}</div>`).join('')}${canR(p)?`<form data-f="${p.id}"><input placeholder="کامنتت رو بنویس" maxlength="200"><button class="btn">ارسال</button></form>`:`<p class="mut">فقط ${p.reply==='follow'?'کسایی که نویسنده دنبال می‌کنه':'کسایی که توی پست منشن شدن'} می‌تونن جواب بدن.</p>`}</div>`:'';
return`<article class="post"><a data-a="user" data-i="${p.username}">${av(p.username)}</a><div class="pb"><div class="pm"><b>${esc(u.name||p.username)}</b>${bd(p.username)}<span class="mut">@${p.username} · ${tm(p.time)}</span>${p.time>Date.now()?`<span class="pill">زمان‌بندی‌شده: ${dt(p.time)}</span>`:''}${u.pin===p.id&&route==='profile'?'<i class="bi bi-pin-angle-fill mut" title="سنجاق‌شده"></i>':''}</div><p class="pt">${tags(esc(long?p.text.slice(0,500)+'…':p.text))}</p>${long?`<a class="tag" data-a="exp" data-i="${p.id}">نمایش بیشتر</a>`:''}${p.imgs&&p.imgs.length?`<div class="ig g${p.imgs.length}">${p.imgs.map(s=>`<img src="${s}" alt="">`).join('')}</div>`:''}${p.poll?poll(p):''}${p.quote?qb(p.quote):''}<div class="pa"><button data-a="cmt" data-i="${p.id}" title="کامنت"><i class="bi bi-chat"></i>${fa(p.comments.length)}</button><button data-a="rt" data-i="${p.id}" class="${rt?'gr':''}" title="ریپست"><i class="bi bi-repeat"></i>${fa((p.reposts||[]).length)}</button><button data-a="like" data-i="${p.id}" class="${l?'r':''}" title="لایک"><i class="bi bi-heart${l?'-fill':''}"></i>${fa(p.likes.length)}</button><button data-a="bm" data-i="${p.id}" class="${b?'g':''}" title="ذخیره"><i class="bi bi-bookmark${b?'-fill':''}"></i></button><button data-a="share" data-i="${p.id}" title="کپی لینک"><i class="bi bi-link-45deg"></i></button><button data-a="menu" data-i="${p.id}" title="بیشتر"><i class="bi bi-three-dots"></i></button>${menu}</div>${cmt}</div></article>`};
const vis=p=>p.time<=Date.now()||p.username===me.username,list=a=>(a=a.filter(vis)).length?a.map(post).join(''):'<div class="empty">اینجا هنوز چیزی نیست.</div>';
function res(q){q=q.trim().toLowerCase();let h='';
if(!q){const c={};posts.filter(vis).forEach(p=>(p.text.match(/#[\u0600-\u06FF\w]+/g)||[]).forEach(x=>c[x]=(c[x]||0)+1));const t=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,8);
h=t.length?'<div class="sec">داغ‌ترین هشتگ‌ها</div>'+t.map(([k,n])=>`<a class="tr" data-a="tag" data-i="${esc(k.slice(1))}"><b>${esc(k)}</b><br><span class="mut">${fa(n)} پست</span></a>`).join(''):'<div class="empty">هنوز هشتگی نیست. یه پست با # بنویس.</div>'}
else{const us=users.filter(u=>(u.name+u.username).toLowerCase().includes(q.replace('@',''))),ps=posts.filter(p=>p.text.toLowerCase().includes(q));
h=us.map(u=>`<a class="ur" data-a="user" data-i="${u.username}">${av(u.username)}<div><b>${esc(u.name)}</b>${bd(u.username)}<br><span class="mut">@${u.username}</span></div></a>`).join('')+(ps.length||!us.length?list(ps):'')}
$('#res').innerHTML=h}
function render(){
document.querySelectorAll('.nav [data-r]').forEach(b=>b.classList.toggle('on',b.dataset.r===route));
const own=me.username;let t,h;
if(route==='home'){t='خانه';h=composeHTML()+list(posts)}
else if(route==='explore'){t='کاوش';h=`<div style="padding:12px 16px"><input id="q" placeholder="جستجوی کاربر، پست یا #هشتگ" value="${esc(ex)}"></div><div id="res"></div>`}
else if(route==='bm'){t='ذخیره‌شده‌ها';h=list(posts.filter(p=>(bm[own]||[]).includes(p.id)))}
else if(route==='premium'){t='ایگرگ پرمیوم';h=premHTML()}
else{const u=U(tgt||own),m=u.username===own,f=(me.following||[]).includes(u.username);t=u.name;
h=`<div class="prof">${av(u.username,'lg')}<div><b style="font-size:20px">${esc(u.name)}</b> ${bd(u.username)}</div><span class="mut">@${u.username}</span>`+
(edit&&m?`<input id="en" value="${esc(u.name)}" maxlength="30"><textarea id="eb" maxlength="160" placeholder="بایو">${esc(u.bio||'')}</textarea><label class="btn o">انتخاب عکس پروفایل<input id="ef" type="file" accept="image/*" hidden></label><button class="btn" data-a="saveP">ذخیره</button>`:`<p>${esc(u.bio||'')}</p>`)+
`<div class="mut"><b>${fa(posts.filter(p=>p.username===u.username).length)}</b> پست · <b>${fa((u.followers||[]).length)}</b> فالوور · <b>${fa((u.following||[]).length)}</b> دنبال‌شده</div>`+
(m?(edit?'':'<button class="btn o" data-a="editP">ویرایش پروفایل</button>'):`<button class="btn ${f?'o':''}" data-a="follow" data-i="${u.username}">${f?'دنبال‌شده':'دنبال کن'}</button>`)+`</div>`+list(prof(u))}
$('#title').textContent=t;$('#view').innerHTML=h;if(route==='explore')res(ex)}
function premHTML(){const u=me,x=PLANS[plan],left=u.premiumUntil?Math.ceil((u.premiumUntil-Date.now())/864e5):0;
const perk=(i,t,s)=>`<li><i class="bi ${i}"></i><div><b>${t}</b><br><span class="mut">${s}</span></div></li>`;
return'<div class="hero"><i class="bi bi-star-fill"></i><h2>ایگرگ پرمیوم</h2><p class="mut">بهترین تجربه ایگرگ</p></div>'
+(u.premium?`<div class="stat"><b><i class="bi bi-star-fill b-g"></i> اشتراک ${(PLANS[u.premiumPlan]||{n:'ویژه'}).n} فعاله</b>${u.premiumUntil?`<span class="mut">تا ${day(u.premiumUntil)} · ${fa(left)} روز مونده</span>`:''}</div>`:'')
+'<ul class="perks">'+perk('bi-patch-check-fill','نشان طلایی','کنار اسمت و دور عکس پروفایلت')+perk('bi-pencil-square','پست تا ۵۰۰۰ کاراکتر','به‌جای ۱۲۵۰ کاراکتر')+perk('bi-lightning-charge-fill','پست نامحدود در روز','کاربر عادی ۳ پست در ۲۴ ساعت')+perk('bi-bookmarks-fill','بوکمارک نامحدود','کاربر عادی تا ۱۰ پست ذخیره می‌کنه')+'</ul>'
+'<div class="plans">'+Object.entries(PLANS).map(([k,p])=>`<button class="plan ${plan===k?'sel':''}" data-a="plan" data-i="${k}">${k==='yearly'?'<em>۳۳٪ تخفیف</em>':''}<span>${p.n}</span><b>${money(p.p)}</b></button>`).join('')+'</div>'
+(pay?`<form id="pf" class="pay"><b>پرداخت اشتراک ${x.n} — ${money(x.p)}</b><input id="cn" dir="ltr" inputmode="numeric" placeholder="شماره کارت" maxlength="19" autocomplete="off"><div class="row"><input id="ce" dir="ltr" placeholder="MM/YY" maxlength="5" autocomplete="off"><input id="cv" dir="ltr" inputmode="numeric" placeholder="CVV" maxlength="4" autocomplete="off"></div><input id="ch" placeholder="نام صاحب کارت" autocomplete="off"><p class="mut">پرداخت آزمایشیه؛ هیچ مبلغی کم نمی‌شه و اطلاعات کارت ذخیره نمی‌شه.</p><div id="pe" class="err" role="alert"></div><button class="btn gold" id="pb">پرداخت ${money(x.p)}</button></form>`
:`<div style="padding:0 16px 24px"><button class="btn gold" data-a="buy" style="width:100%;padding:12px">${u.premium?'تمدید':'خرید'} اشتراک ${x.n} — ${money(x.p)}</button></div>`)}
function pay_(){const g=i=>$('#'+i).value.trim(),n=g('cn').replace(/\D/g,''),e=$('#pe'),m=/^(0[1-9]|1[0-2])\/(\d{2})$/.exec(g('ce'));
if(n.length!==16)return e.textContent='شماره کارت باید ۱۶ رقم باشه.';
if(!m)return e.textContent='تاریخ انقضا رو به شکل MM/YY وارد کن.';
if(new Date(2000+ +m[2],+m[1],1)<=Date.now())return e.textContent='این کارت منقضی شده.';
if(!/^\d{3,4}$/.test(g('cv')))return e.textContent='CVV باید ۳ یا ۴ رقم باشه.';
if(!g('ch'))return e.textContent='نام صاحب کارت رو وارد کن.';
const b=$('#pb');b.disabled=true;b.textContent='در حال پردازش...';
setTimeout(()=>{const x=PLANS[plan];me.premiumUntil=Math.max(Date.now(),me.premium&&me.premiumUntil||0)+x.d*864e5;me.premium=true;me.premiumPlan=plan;me.premiumDate=me.premiumDate||Date.now();pays.unshift({id:Date.now(),username:me.username,plan,amount:x.p,time:Date.now()});pay=false;save();render();toast('اشتراک پرمیوم فعال شد')},1500)}
function start(x){me=x;$('#auth').hidden=true;$('#app').hidden=false;$('#adm').hidden=!me.isAdmin;route='home';render()}
function auth(){const u=$('#au').value.trim().replace(/[^\w]/g,''),pw=$('#ap').value,n=$('#an').value.trim(),er=$('#er');
if(!u||pw.length<6)return er.textContent='نام کاربری و رمز (حداقل ۶ کاراکتر) رو وارد کن.';
if(ban.includes(u))return er.textContent='این حساب مسدود شده است.';
let x=U(u);
if(reg){if(x)return er.textContent='این نام کاربری قبلاً گرفته شده.';if(!n)return er.textContent='نام نمایشی رو وارد کن.';x={username:u,password:pw,name:n,bio:'',avatar:'',following:[],followers:[],isAdmin:false,verified:false,premium:false,joined:Date.now()};users.push(x);save()}
else if(!x||x.password!==pw)return er.textContent='نام کاربری یا رمز اشتباهه.';
S('sess',u);start(x)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-r]');if(!b)return;const{a,i,r,k}=b.dataset,id=+i,p=posts.find(x=>x.id===id);
if(r){route=r;tgt=null;ex='';edit=false;pay=false;return render()}
if(a==='mode'){reg=!reg;$('#an').hidden=!reg;$('#ab').textContent=reg?'ساخت حساب':'ورود';b.textContent=reg?'حساب داری؟ وارد شو':'حساب نداری؟ ثبت‌نام کن';$('#er').textContent='';return}
if(a==='out'){localStorage.removeItem('yg14_sess');return location.reload()}
mn=a==='menu'?(mn===id?null:id):null;
if(a==='user'){route='profile';tgt=i;edit=false}
else if(a==='tag'){route='explore';ex='#'+i}
else if(a==='post'){const t=draft.trim().slice(0,max()),pl=cm.poll&&cm.poll.o.map(x=>x.trim()).filter(Boolean),now=Date.now(),at=cm.sc&&cm.sched?new Date(cm.sched).getTime():now;
if(cm.poll&&pl.length<2)return toast('نظرسنجی حداقل ۲ گزینه می‌خواد.');
if(!t&&!cm.imgs.length&&!cm.poll)return toast('چیزی بنویس یا عکس/نظرسنجی بذار.');
if(at<now&&cm.sc&&cm.sched||at>now&&at<now+6e4)return toast('زمان‌بندی باید حداقل یک دقیقه بعد باشه.');
me.plog=(me.plog||[]).filter(x=>now-x<864e5);
if(!me.premium&&!me.isAdmin&&me.plog.length>=3){const h=Math.ceil((Math.min(...me.plog)+864e5-now)/36e5);return toast('سقف ۳ پست در ۲۴ ساعت پر شده؛ '+fa(h)+' ساعت دیگه یا با پرمیوم نامحدود بذار.')}
me.plog.push(now);
posts.unshift({id:now,username:me.username,text:t,time:at,likes:[],reposts:[],comments:[],imgs:cm.imgs,reply:cm.reply,quote:cm.q||0,poll:pl&&pl.length>1?{o:pl.map(x=>({t:x,v:[]})),end:at+cm.poll.d*6e4}:0});
draft='';cm={imgs:[],reply:'all'};toast(at>now?'پست زمان‌بندی شد':'پست منتشر شد')}
else if(a==='like')p.likes.includes(me.username)?p.likes=p.likes.filter(x=>x!==me.username):p.likes.push(me.username);
else if(a==='cmt')open=open===id?null:id;
else if(a==='bm'){const k=bm[me.username]=bm[me.username]||[],j=k.indexOf(id);if(j<0){if(!me.premium&&k.length>=10){route='premium';save();render();return toast('سقف ۱۰ بوکمارک پر شده؛ با پرمیوم نامحدود ذخیره کن.')}k.push(id)}else k.splice(j,1)}
else if(a==='share'){navigator.clipboard&&navigator.clipboard.writeText(location.href.split('#')[0]+'#post-'+id);return toast('لینک پست کپی شد')}
else if(a==='del'){if(!confirm('این پست حذف بشه؟'))return;posts=posts.filter(x=>x.id!==id)}
else if(a==='rep'){const why=prompt('دلیل گزارش؟','محتوای نامناسب');if(!why)return;reps.unshift({id:Date.now(),type:'post',targetId:id,reason:why,reporter:me.username,reportedUser:p.username,content:p.text.slice(0,100),time:Date.now(),status:'open'});save();return toast('گزارش ثبت شد. ممنون!')}
else if(a==='exp')exp.add(id);
else if(a==='rt'){p.reposts=p.reposts||[];const j=p.reposts.indexOf(me.username);j<0?p.reposts.push(me.username):p.reposts.splice(j,1)}
else if(a==='qt'){cm.q=id;route='home';scrollTo(0,0)}
else if(a==='rq')cm.q=0;
else if(a==='pin')me.pin=me.pin===id?0:id;
else if(a==='vote'){const o=p.poll;if(Date.now()<=o.end&&!o.o.some(x=>x.v.includes(me.username)))o.o[+k].v.push(me.username)}
else if(a==='rmi')cm.imgs.splice(+i,1);
else if(a==='emo')draft+=i;
else if(a==='tgE')cm.emo=!cm.emo;
else if(a==='tgP')cm.poll=cm.poll?null:{o:['',''],d:1440};
else if(a==='po+')cm.poll.o.push('');
else if(a==='tgS'){cm.sc=!cm.sc;if(!cm.sc)cm.sched=''}
else if(a==='plan')plan=i;
else if(a==='buy')pay=true;
else if(a==='editP')edit=true;
else if(a==='saveP'){me.name=$('#en').value.trim()||me.name;me.bio=$('#eb').value.trim();edit=false;toast('پروفایل ذخیره شد')}
else if(a==='follow'){const t=U(i),k=(me.following=me.following||[]).indexOf(i);t.followers=t.followers||[];if(k<0){me.following.push(i);t.followers.push(me.username)}else{me.following.splice(k,1);t.followers=t.followers.filter(x=>x!==me.username)}}
save();render()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(f.id==='af')return auth();if(f.id==='pf')return pay_();
const t=f.querySelector('input').value.trim(),p=posts.find(x=>x.id==f.dataset.f);if(!t||!p||!canR(p))return;p.comments.push({username:me.username,text:t,time:Date.now()});save();render()});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='cn')t.value=t.value.replace(/\D/g,'').slice(0,16).replace(/(\d{4})(?=\d)/g,'$1 ');if(t.id==='ce'){const v=t.value.replace(/\D/g,'').slice(0,4);t.value=v.length>2?v.slice(0,2)+'/'+v.slice(2):v}if(t.id==='tx'){draft=t.value;$('#cc').innerHTML=ring();$('#pbtn').disabled=!ok()}if(t.dataset.po!==undefined){cm.poll.o[+t.dataset.po]=t.value;$('#pbtn').disabled=!ok()}if(t.id==='q'){ex=t.value;res(ex)}});
document.addEventListener('change',e=>{const id=e.target.id;
if(id==='rs'){cm.reply=e.target.value;return}
if(id==='pd'){cm.poll.d=+e.target.value;return}
if(id==='sc'){cm.sched=e.target.value;render();return}
if(id==='im'){const fs=[...e.target.files].slice(0,4-cm.imgs.length);Promise.all(fs.map(f=>new Promise(done=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,720/Math.max(i.width,i.height));c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);done(c.toDataURL('image/jpeg',.7))};i.onerror=()=>done(null);i.src=r.result};r.readAsDataURL(f)}))).then(l=>{cm.imgs.push(...l.filter(Boolean));render()});return}
const f=e.target.files&&e.target.files[0];if(e.target.id!=='ef'||!f)return;
const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,256/Math.max(i.width,i.height));c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);
me.name=$('#en').value.trim()||me.name;me.bio=$('#eb').value;me.avatar=c.toDataURL('image/jpeg',.8);save();render();toast('عکس پروفایل عوض شد')};i.src=r.result};r.readAsDataURL(f)});
const s=L('sess');if(s&&U(s)&&!ban.includes(s))start(U(s));
