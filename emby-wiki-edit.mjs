import {ROLES,chinaDate} from './emby-wiki-schema.mjs';
import {getProfile} from './emby-wiki-gateway.mjs?v=ly46';
import {api,el,safeCover} from './emby-wiki-ui.mjs?v=ly46';
import {avatarSources,attachWikiAvatar} from './emby-wiki-icons.mjs?v=20261220.avatarEdit1';
import {profileFields,statFields,labels,same,correctionSnapshot,validateChanges,mergeCorrection,snapshotStats} from './emby-wiki-correction.mjs';
const $=id=>document.getElementById(id),form=$('edit-form'),host=$('edit-fields'),status=$('edit-status'),submit=$('edit-submit');
const key=new URLSearchParams(location.search).get('emby')||'',nodes=new Map();let x,original,busy=false,done=false,id,evidenceData='',imageBusy=false,imageRun=0,avatarData='',avatarBusy=false,avatarRun=0;
const back=new URL('./emby-wiki.html',location.href);if(key)back.searchParams.set('emby',key);$('edit-back').href=back.href;
for(const role of ROLES){const option=el('option',role);option.value=role;$('edit-role').append(option)}
$('edit-submission-date').value=chinaDate();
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
function preview(){const patch=changes(),keys=Object.keys(patch),count=keys.length+(avatarData?1:0);$('edit-count').textContent=count?'已修改 '+count+' 项 · 未修改的资料保持原样':'尚未修改资料';$('edit-diff').replaceChildren();for(const k of keys)$('edit-diff').append(el('dt',labels[k]),el('dd',fmt(original[k])+' → '+fmt(patch[k])));if(avatarData)$('edit-diff').append(el('dt','服务器头像'),el('dd','更换为新上传的头像'));submit.disabled=busy||done||imageBusy||avatarBusy||!count}
function group(title,defs){const s=el('section',undefined,'wk-form-section');s.append(el('h2',title));for(const f of defs)field(s,f);host.append(s)}
async function init(){try{if(!key)throw Error('缺少服务器档案编号，请返回目录后重新选择。');const d=await getProfile(key,{force:true});x=d.item;if(!x)throw Error('未找到档案，请返回目录刷新。');if(d.partial)throw Error('资料尚未完整加载，请刷新后重试，避免误改。');original=correctionSnapshot(x);const currentSources=avatarSources(x,safeCover(x.coverUrl)?x.coverUrl:'');if(currentSources.length){const img=$('edit-avatar-current');img.hidden=false;$('edit-avatar-current-empty').hidden=true;attachWikiAvatar(img,currentSources,{alt:'当前服务器头像',onFail:()=>{$('edit-avatar-current-empty').hidden=false;$('edit-avatar-current-empty').textContent='当前头像暂未加载'}})}$('edit-title').textContent='修改 · '+x.name;document.title=x.name+' · 修改本服资料';group('基本资料',profileFields.slice(0,8));group('媒体库统计',statFields);group('使用规则及公开入口',profileFields.slice(8));fill();id='correction-'+crypto.randomUUID();status.textContent='';form.hidden=false;preview()}catch(e){status.textContent=e.message;status.className='wk-notice wk-error'}}
async function compressEvidence(file,{square=false}={}){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size||file.size>5000000)throw Error('请选择不超过 5 MB 的 JPG、PNG 或 WebP 图片');
 const url=URL.createObjectURL(file),img=new Image();
 try{img.src=url;await img.decode();if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>40000000)throw Error('图片尺寸过大，请先缩小图片');
  if(square&&(img.naturalWidth!==img.naturalHeight||img.naturalWidth<320))throw Error('头像须为1:1正方形，且至少320×320像素');
  for(let size=square?720:1600;size>=(square?720:480);size=Math.round(size*.75)){
   const scale=square?size/img.naturalWidth:Math.min(1,size/img.naturalWidth,size/img.naturalHeight),canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const quality of [.85,.72,.58]){const data=canvas.toDataURL('image/jpeg',quality);if(data.startsWith('data:image/jpeg;base64,')&&data.length<290000)return data}
  }throw Error('图片压缩后仍过大，请更换图片');
 }finally{URL.revokeObjectURL(url)}
}
function clearEvidence(){imageRun++;imageBusy=false;evidenceData='';$('edit-evidence-file').value='';$('edit-evidence-preview').hidden=true;$('edit-evidence-preview').removeAttribute('src');$('edit-evidence-remove').hidden=true;$('edit-evidence-message').textContent='';preview()}
$('edit-evidence-file').onchange=async()=>{
 if(busy||done)return;const file=$('edit-evidence-file').files[0];if(!file){clearEvidence();return}
 const run=++imageRun;evidenceData='';imageBusy=true;$('edit-evidence-preview').hidden=true;$('edit-evidence-remove').hidden=false;$('edit-evidence-message').textContent='正在处理图片…';preview();
 try{const data=await compressEvidence(file);if(run!==imageRun)return;evidenceData=data;$('edit-evidence-preview').src=data;$('edit-evidence-preview').hidden=false;$('edit-evidence-message').textContent='图片凭证已就绪'}
 catch(e){if(run!==imageRun)return;clearEvidence();$('edit-evidence-message').textContent=e.message}
 finally{if(run===imageRun){imageBusy=false;preview()}}
};
$('edit-evidence-remove').onclick=()=>{if(!busy&&!done)clearEvidence()};
function clearAvatar(){avatarRun++;avatarBusy=false;avatarData='';$('edit-avatar-file').value='';$('edit-avatar-preview').hidden=true;$('edit-avatar-preview').removeAttribute('src');$('edit-avatar-empty').hidden=false;$('edit-avatar-remove').hidden=true;$('edit-avatar-message').textContent='';preview()}
$('edit-avatar-file').onchange=async()=>{
 if(busy||done)return;const file=$('edit-avatar-file').files[0];if(!file){clearAvatar();return}
 const run=++avatarRun;avatarData='';avatarBusy=true;$('edit-avatar-preview').hidden=true;$('edit-avatar-empty').hidden=false;$('edit-avatar-remove').hidden=false;$('edit-avatar-message').textContent='正在处理头像…';preview();
 try{const data=await compressEvidence(file,{square:true});if(run!==avatarRun)return;avatarData=data;$('edit-avatar-preview').src=data;$('edit-avatar-preview').hidden=false;$('edit-avatar-empty').hidden=true;$('edit-avatar-message').textContent='新头像已就绪，审核通过后生效'}
 catch(e){if(run!==avatarRun)return;clearAvatar();$('edit-avatar-message').textContent=e.message}
 finally{if(run===avatarRun){avatarBusy=false;preview()}}
};
$('edit-avatar-remove').onclick=()=>{if(!busy&&!done)clearAvatar()};
form.addEventListener('input',preview);form.addEventListener('change',preview);
$('edit-reset').onclick=()=>{if(!busy&&!done){fill();clearEvidence();clearAvatar();preview()}};
form.onsubmit=async e=>{e.preventDefault();if(busy||done||imageBusy||avatarBusy||!x)return;try{
 const raw=changes();if(!Object.keys(raw).length&&!avatarData)throw Error('请至少修改一项资料或头像');const patch=Object.keys(raw).length?validateChanges(raw):{};if(Object.keys(patch).length)mergeCorrection({},patch,snapshotStats(original));const nickname=$('edit-nickname').value.trim(),role=$('edit-role').value;if(!nickname||nickname.length>40)throw Error('请填写投稿人昵称');if(!ROLES.includes(role))throw Error('请选择你与服务器的关系');if(!$('edit-confirm').checked)throw Error('请确认资料可公开');
 busy=true;$('edit-evidence-file').disabled=true;$('edit-evidence-remove').disabled=true;$('edit-avatar-file').disabled=true;$('edit-avatar-remove').disabled=true;preview();status.textContent='正在提交修改…';await import('./emby-wiki-explore.mjs?v=ly46').then(m=>m.fellow('receipt',{k:id})).catch(()=>{});const data=await api('/emby-wiki-correction',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,key:x.catalogKey,sourceId:String(x.id||''),version:x.catalogVersion||0,changes:patch,before:Object.fromEntries(Object.keys(patch).map(k=>[k,original[k]])),reason:$('edit-reason').value.trim(),nickname,role,evidenceData,avatarData,avatarBefore:x.avatarOverrideUrl||'',confirm:true})});
 done=true;form.querySelectorAll('input,textarea,select,button').forEach(n=>n.disabled=true);status.textContent='修改已提交，等待管理员审核。审核通过后只更新本服资料。编号：'+data.id;status.className='wk-notice wk-success';status.scrollIntoView({block:'center'});
 }catch(err){status.textContent=err.message;status.className='wk-notice wk-error';status.scrollIntoView({block:'center'})}finally{busy=false;if(!done){$('edit-evidence-file').disabled=false;$('edit-evidence-remove').disabled=false;$('edit-avatar-file').disabled=false;$('edit-avatar-remove').disabled=false}preview()}};
init();
