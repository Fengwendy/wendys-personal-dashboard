import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const URL='https://ddgfmkvvuzmdaunfxeqo.supabase.co';
const KEY='sb_publishable_-jgBhSiGcY8OPYlI7rTr3A_EquIBgjp';
const db=createClient(URL,KEY),$=id=>document.getElementById(id);
const date=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const now=new Date(),today=date(now),next=new Date(now);next.setDate(now.getDate()+1);const tomorrow=date(next);
let user=null,items=[],filter='all';
$('todayLabel').textContent=now.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'});
$('dateHeading').textContent=now.toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'});$('entryDate').value=today;
const cats={work:'工作',study:'学习',sport:'运动',life:'生活'};
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200)}
function auth(on){$('auth').hidden=on;$('app').hidden=!on;$('out').hidden=!on}
async function load(){let {data,error}=await db.from('entries').select('*').order('entry_date',{ascending:false}).order('created_at',{ascending:false}).limit(100);if(error){toast(error.message);return}items=data||[];render()}
function task(e){return `<div class="task"><input type="checkbox" data-check="${e.id}" ${e.completed?'checked':''}><div class="copy ${e.completed?'done':''}"><b>${esc(e.title)}</b><small>${cats[e.category]}${e.content?' · '+esc(e.content):''}</small></div><button class="del" data-del="${e.id}">×</button></div>`}
function render(){let a=items.filter(x=>x.entry_date===today),b=items.filter(x=>x.entry_date===tomorrow),done=a.filter(x=>x.completed).length,p=a.length?Math.round(done/a.length*100):0;$('todayTasks').className='list'+(a.length?'':' empty');$('todayTasks').innerHTML=a.length?a.map(task).join(''):'今天还没有安排，写下第一件小事吧。';$('tomorrowTasks').className='list'+(b.length?'':' empty');$('tomorrowTasks').innerHTML=b.length?b.map(task).join(''):'明天的你会感谢今天的安排。';$('pct').textContent=p+'%';$('bar').style.width=p+'%';let r=items.filter(x=>filter==='all'||x.category===filter).slice(0,15);$('recent').className='list'+(r.length?'':' empty');$('recent').innerHTML=r.length?r.map(x=>`<article class="entry"><span class="tag">${x.completed?'已完成':'记录'}</span><b>${esc(x.title)}</b><small>${x.entry_date} · ${cats[x.category]}</small>${x.content?`<p>${esc(x.content)}</p>`:''}<button class="del" data-del="${x.id}">删除</button></article>`).join(''):'你的生活碎片会出现在这里。';document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x.dataset.filter===filter))}
$('login').onclick=async()=>{let {data,error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(error){$('authmsg').textContent=error.message;return}user=data.user;auth(true);await load()};
$('signup').onclick=async()=>{let {data,error}=await db.auth.signUp({email:$('email').value.trim(),password:$('password').value});$('authmsg').textContent=error?error.message:(data.session?'注册成功。':'注册成功，请查看邮箱完成验证后再登录。')};
$('out').onclick=async()=>{await db.auth.signOut();user=null;auth(false)};
$('entryForm').onsubmit=async e=>{e.preventDefault();let row={user_id:user.id,title:$('title').value.trim(),content:$('content').value.trim(),category:$('category').value,entry_date:$('entryDate').value,completed:false};let {error}=await db.from('entries').insert(row);if(error){$('formmsg').textContent=error.message;return}$('entryForm').reset();$('entryDate').value=today;$('formmsg').textContent='已保存到云端 ♡';await load();toast('记录已保存')};
document.querySelectorAll('[data-filter]').forEach(x=>x.onclick=()=>{filter=x.dataset.filter;render()});
document.addEventListener('change',async e=>{if(e.target.dataset.check){let {error}=await db.from('entries').update({completed:e.target.checked}).eq('id',e.target.dataset.check);if(error)toast(error.message);else load()}});
document.addEventListener('click',async e=>{if(e.target.dataset.del){if(!confirm('确定删除这条记录吗？'))return;let {error}=await db.from('entries').delete().eq('id',e.target.dataset.del);if(error)toast(error.message);else load()}});
db.auth.onAuthStateChange(async(_event,session)=>{user=session?.user||null;if(user){auth(true);await load()}else auth(false)});
let {data:{session}}=await db.auth.getSession();if(session){user=session.user;auth(true);await load()}else auth(false);
