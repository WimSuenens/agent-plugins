(function(){
var d=document.documentElement;
document.querySelector('.theme').addEventListener('click',function(){d.dataset.theme=d.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem(d.dataset.key,d.dataset.theme)}catch(e){}});
var m=document.querySelector('.menu');
function setMenu(o){m.setAttribute('aria-expanded',o);document.body.classList.toggle('nav-open',o)}
m.addEventListener('click',function(){setMenu(m.getAttribute('aria-expanded')!=='true')});
var sd=document.getElementById('sd'),inp=sd.querySelector('input');
function openS(){if(!sd.open){sd.showModal();inp.focus()}}
document.querySelectorAll('[data-search]').forEach(function(b){b.addEventListener('click',openS)});
document.addEventListener('keydown',function(e){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openS()}if(e.key==='Escape')setMenu(false)});
inp.addEventListener('input',function(){var q=inp.value.toLowerCase();sd.querySelectorAll('li').forEach(function(li){li.hidden=li.textContent.toLowerCase().indexOf(q)<0})});
sd.addEventListener('click',function(e){if(e.target===sd||e.target.closest('a'))sd.close()});
document.querySelectorAll('.lang button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.lang button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})})});
var live=document.createElement('p');live.className='sr';live.setAttribute('role','status');document.body.appendChild(live);
function copy(text,b){var s=b.querySelector('span'),old=s.textContent;
function done(t){s.textContent=t;live.textContent=t;setTimeout(function(){s.textContent=old},1600)}
(navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(function(){done('Copied')},function(){done('Select to copy')})}
document.querySelectorAll('.copy').forEach(function(b){b.addEventListener('click',function(){copy(b.dataset.copy,b)})});
var cp=document.querySelector('.copypage');if(cp)cp.addEventListener('click',function(){copy(document.getElementById('main').innerText,cp)});
document.querySelectorAll('.mtoc a').forEach(function(a){a.addEventListener('click',function(){a.closest('details').open=false})});
var secs=[].slice.call(document.querySelectorAll('[data-sec]'));
if(secs.length){var spy=function(){var cur=secs[0];secs.forEach(function(s){if(s.getBoundingClientRect().top<innerHeight*0.35)cur=s});
if(innerHeight+scrollY>=d.scrollHeight-4)cur=secs[secs.length-1];
secs.forEach(function(s){s.classList.toggle('on',s===cur)});
document.querySelectorAll('[data-spy]').forEach(function(a){if(a.dataset.spy===cur.id)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')})};
addEventListener('scroll',spy,{passive:true});spy()}
})();
