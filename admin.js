// Админ панель (демо: аутентификациясыз / без аутентификации)
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bi=a=>Array.isArray(a)?a.join(' | '):a;
const C={
 news:{n:'Жаңалықтар',f:[['cat','Санат/Категория','sel',['news','event','conf','contest','alert']],['date','Күні','date'],['t','Тақырып kk | ru','bi'],['b','Мәтін kk | ru','bi']]},
 schedule:{n:'Кесте',f:[['day','Күн 1-6','num'],['time','Уақыт','time'],['s','Пән kk | ru','bi'],['t','Оқытушы','text'],['r','Аудитория','text']]},
 exams:{n:'Емтихандар',f:[['date','Күні','date'],['s','Пән kk | ru','bi']]},
 teachers:{n:'Оқытушылар',f:[['name','Аты-жөні','text'],['subj','Пән kk | ru','bi'],['dept','Кафедра kk | ru','bi'],['email','Email','text']]},
 books:{n:'Кітаптар',f:[['title','Атауы','text'],['author','Автор','text'],['cat','Санат','text'],['link','Сілтеме https://','text']]},
 qa:{n:'Чат-бот',f:[['topic','Тақырып','sel',Object.keys(TOPICS)],['kw','Кілт сөздер (үтір)','kw'],['a','Жауап kk | ru','bi']]}};
let tab='news',edit=null;
function tabs(){$('#tabs').innerHTML=Object.entries(C).map(([k,v])=>`<button class="chip" style="${k===tab?'background:var(--blue);color:#fff':''}" onclick="sw('${k}')">${v.n}</button>`).join('')+`<button class="chip" onclick="sw('stats')">📊 Статистика</button>`}
function sw(k){tab=k;edit=null;tabs();draw()}
function val(f,x){const v=x?x[f[0]]:'';return f[2]==='bi'?bi(v||''):f[2]==='kw'?(v||[]).join(', '):v??''}
function draw(){const p=$('#panel');if(tab==='stats')return stats(p);const c=C[tab],d=DB.get(tab),x=edit?d.find(i=>i.id===edit):null;
 p.innerHTML=`<div class="card"><h2>${x?'✎':'＋'} ${c.n}</h2><form class="form" onsubmit="save(event)">${c.f.map(f=>f[2]==='sel'?`<select name="${f[0]}">${f[3].map(o=>`<option ${val(f,x)==o?'selected':''}>${o}</option>`).join('')}</select>`:`<input name="${f[0]}" placeholder="${f[1]}" type="${['date','time'].includes(f[2])?f[2]:f[2]==='num'?'number':'text'}" value="${esc(val(f,x))}">`).join('')}<button class="btn pri">Сақтау</button>${x?'<button type="button" class="btn" onclick="edit=null;draw()">Болдырмау</button>':''}</form><div class="err" id="err"></div></div>
 <div class="card scroll" style="margin-top:14px"><table>${d.map(i=>`<tr><td>${esc(c.f.slice(0,3).map(f=>f[2]==='bi'?bi(i[f[0]]):f[2]==='kw'?(i[f[0]]||[]).join(','):i[f[0]]).join(' · '))}</td><td style="white-space:nowrap"><button class="btn sm" onclick="edit=${i.id};draw()">✎</button> <button class="btn sm del" onclick="del(${i.id})">✕</button></td></tr>`).join('')}</table></div>`}
function save(e){e.preventDefault();const fd=Object.fromEntries(new FormData(e.target)),c=C[tab],o={};
 for(const f of c.f){const v=(fd[f[0]]||'').trim();if(!v){$('#err').textContent='Барлық өрісті толтырыңыз / Заполните все поля';return}
  o[f[0]]=f[2]==='bi'?(()=>{const a=v.split('|').map(s=>s.trim());return [a[0],a[1]||a[0]]})():f[2]==='kw'?v.split(',').map(s=>s.trim()).filter(Boolean):f[2]==='num'?Math.min(6,Math.max(1,+v)):v}
 if(o.link&&!/^https?:\/\//.test(o.link)){$('#err').textContent='https:// керек';return}
 if(o.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)){$('#err').textContent='Email пішімі дұрыс емес / Неверный формат email';return}
 const d=DB.get(tab);if(edit){Object.assign(d.find(i=>i.id===edit),o)}else d.push({id:Date.now(),...o});DB.set(tab,d);edit=null;draw();toast('✓')}
function del(id){if(confirm('Жою / Удалить?')){DB.set(tab,DB.get(tab).filter(i=>i.id!==id));draw()}}
function stats(p){const s=DB.get('stats'),fb=DB.get('feedback');p.innerHTML=`<div class="grid"><div class="card"><div class="stat">${s.visits}</div>Кіру / Визиты</div><div class="card"><div class="stat">${s.chats}</div>Чат сұрақтары</div><div class="card"><div class="stat">${s.searches}</div>Іздеу</div></div>
 <div class="card" style="margin-top:14px"><h2>Кері байланыс (${fb.length})</h2>${fb.map(f=>`<div class="row"><span><b>${esc(f.n)}</b>: ${esc(f.m)}</span><span class="mut">${f.d.slice(0,10)}</span></div>`).join('')}</div>
 <p><button class="btn" onclick="exp()">⬇ JSON</button> <button class="btn del" onclick="if(confirm('Reset?')){DB.reset();location.reload()}">Демо-деректерді қалпына келтіру</button></p>`}
function exp(){const o={};Object.keys(DEFAULTS).forEach(k=>o[k]=DB.get(k));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));a.download='uniassist-data.json';a.click()}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1500)}
const pr=DB.get('profile');document.documentElement.dataset.theme=pr.theme;tabs();draw();
