import {getDirectory} from './emby-wiki-directory.mjs?v=20261220.echofamily1';
import {api,el} from './emby-wiki-ui.mjs?v=20261220.liminalpolicy1';
import {profileFields,statFields,labels,same,correctionSnapshot,validateChanges,mergeCorrection,snapshotStats} from './emby-wiki-correction.mjs';
const $=id=>document.getElementById(id),form=$('edit-form'),host=$('edit-fields'),status=$('edit-status'),submit=$('edit-submit');
const key=new URLSearchParams(location.search).get('emby')||'',nodes=new Map();let x,original,busy=false,done=false,id;
const back=new URL('./emby-wiki.html',location.href);if(key)back.searchParams.set('emby',key);$('edit-back').href=back.href;
function field(group,[k,label,type,options]){
 const wrap=el('label',undefined,'wk-field');wrap.append(el('span',label));let n;
 if(type==='select'||type==='multi'){
  n=el('select');n.multiple=type==='multi';if(n.multiple)n.size=Math.min(options.length,4);
  for(const v of n.multiple?options:['',...options]){const o=el('option',v||'未填写');o.value=v;n.append(o)}
 }else if(type==='textarea'){n=el('textarea');n.rows=3;n.maxLength=options||300}
 else{n=el('input');n.type=type;if(type==='number'){n.min=0;n.max=100000000;n.step=1}else if(type==='text')n.maxLength=options||500}
 n.id='correction-'+k;nodes.set(k,n);wrap.append(n);group.append(wrap);
}
function fill(){for(const [k,n] of nodes){if(n.multiple)for(const o of n.options)o.selected=original[k].includes(o.value);else n.value=original[k]??''}}
function changes(){const out={};for(const [k,n] of nodes){const v=n.multiple?[...n.selectedOptions].map(o=>o.value):n.type==='number'?(n.value===''?null:Number(n.value)):n.value.trim();if(!same(v,original[k]))out[k]=v}return out}
const fmt=v=>Array.isArray(v)?v.join('、')||'未填写':v===null||v===''?'未填写':String(v);
function preview(){const patch=changes(),keys=Object.keys(patch);$('edit-count').textContent=keys.length?'已修改 '+keys.length+' 项 · 未修改的资料保持原样':'尚未修改资料';$('edit-diff').replaceChildren();for(const k of keys)$('edit-diff').append(el('dt',labels[k]),el('dd',fmt(original[k])+' → '+fmt(patch[k])));submit.disabled=busy||done||!keys.length}
function group(title,defs){const s=el('section',undefined,'wk-form-section');s.append(el('h2',title));for(const f of defs)field(s,f);host.append(s)}
async function init(){try{if(!key)throw Error('缺少服务器档案编号，请返回目录后重新选择。');const d=await getDirectory({force:true});x=d.items.find(r=>r.catalogKey===key);if(!x)throw Error('未找到档案，请返回目录刷新。');if(d.partial)throw Error('资料尚未完整加载，请刷新后重试，避免误改。');original=correctionSnapshot(x);$('edit-title').textContent='修改 · '+x.name;document.title=x.name+' · 修改本服资料';group('基本资料',profileFields.slice(0,8));group('媒体库统计',statFields);group('使用规则及公开入口',profileFields.slice(8));fill();id='correction-'+crypto.randomUUID();status.textContent='';form.hidden=false;preview()}catch(e){status.textContent=e.message;status.className='wk-notice wk-error'}}
form.addEventListener('input',preview);form.addEventListener('change',preview);
$('edit-reset').onclick=()=>{if(!busy&&!done){fill();preview()}};
form.onsubmit=async e=>{e.preventDefault();if(busy||done||!x)return;try{
 const patch=validateChanges(changes());mergeCorrection({},patch,snapshotStats(original));if(!$('edit-confirm').checked)throw Error('请确认资料可公开');
 busy=true;preview();status.textContent='正在提交修改…';const data=await api('/emby-wiki-correction',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,key:x.catalogKey,sourceId:String(x.id||''),version:x.catalogVersion||0,changes:patch,before:Object.fromEntries(Object.keys(patch).map(k=>[k,original[k]])),reason:$('edit-reason').value.trim(),confirm:true})});
 done=true;form.querySelectorAll('input,textarea,select,button').forEach(n=>n.disabled=true);status.textContent='修改已提交，等待管理员审核。审核通过后只更新本服资料。编号：'+data.id;status.className='wk-notice wk-success';status.scrollIntoView({block:'center'});
 }catch(err){status.textContent=err.message;status.className='wk-notice wk-error';status.scrollIntoView({block:'center'})}finally{busy=false;preview()}};
init();
