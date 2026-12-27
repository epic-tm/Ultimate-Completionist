import {MODULES,MAX_FILE_BYTES,BackupError,createRegistry,scanLocal,buildBackup,parseBackup,inspectImport,prepareRestore,applyRestore} from './core.mjs';
import {makeScheduler} from '../recall/core.mjs';
const $=id=>document.getElementById(id);
const byId=new Map(MODULES.map(m=>[m.id,m]));
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)};
const make=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const mean=(id)=>byId.get(id)?.name||'Module';
const kb=n=>n>=1048576?(n/1048576).toFixed(2)+' MiB':Math.max(1,Math.ceil(n/1024))+' KiB';
const errorText={unknown_key:'Unexpected field in a module snapshot.',unknown_manifest_key:'Unexpected field in the backup manifest.',unknown_module:'The file contains an unsupported module.',duplicate_module:'The file lists a module more than once.',invalid_module:'A record does not match the current module schema.',file_too_large:'The backup exceeds the 20 MiB file limit. Back up fewer modules at once.',module_too_large:'A module exceeds its safe validation limit.',invalid_json:'The selected file is not valid JSON.',manifest_version:'This is not a compatible Learning Records v1 file.',manifest_modules:'The file has an invalid or empty module list.',schema_mismatch:'The module schema/version differs from this review.',unexpected_absence:'Only rollback files may describe a previously empty slot.',content_mismatch:'The file references content not present in this review version.',recall_invalid:'Recall’s FSRS validator rejected this library or review history.',recall_normalization_required:'Recall would need to alter this snapshot while validating. Use its own validated import to inspect the file.',validator_unavailable:'The required module validator is unavailable. No changes were made.',no_changes:'No selected action would change records.',module_not_ready:'The current local module is invalid or unavailable. It will not be overwritten.',select_modules:'Select at least one ready module.',stale_local:'Local records changed after preview. Rescan and prepare again.',storage_unavailable:'Browser storage is not available.',structure_limit:'This file is too deeply nested or has too many values.',invalid_action:'This restore action is not available for the current snapshot.'};
let registry=null,states=[],selected=new Set(),manifest=null,choices={},plan=null,rollbackInitiated=false,lastRollback=null,scanGeneration=0;
function notice(message,type='ok'){const node=$('status');node.textContent=message;node.className='notice'+(type==='error'?' error':type==='warning'?' warning':'');node.hidden=false}
function clearNotice(){$('status').hidden=true;$('status').textContent=''}
function report(e){const code=e instanceof BackupError?e.code:'unexpected';notice((e?.moduleId?mean(e.moduleId)+': ':'')+(errorText[code]||'Unable to complete that action. No unvalidated records were accepted.'),'error')}
function icon(m){const slot=make('span','','module-icon'),img=make('img','','uc-pixel');img.src=m.icon;img.alt='';img.width=32;img.height=32;slot.append(img);return slot}
function download(text,filename){const blob=new Blob([text],{type:'application/json'}),url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)}
function filename(prefix){return prefix+'-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.json'}
function selectTab(name){
 const exporting=name==='export';$('tab-export').setAttribute('aria-pressed',String(exporting));$('tab-import').setAttribute('aria-pressed',String(!exporting));$('export-panel').hidden=!exporting;$('import-panel').hidden=exporting;clearNotice();
}
$('tab-export').onclick=()=>selectTab('export');$('tab-import').onclick=()=>selectTab('import');
function updateExport(){
 const ready=states.filter(s=>s.status==='ready'),chosen=ready.filter(s=>selected.has(s.id));
 $('selection-count').textContent=chosen.length+' / '+ready.length+' ready selected';$('download').disabled=!chosen.length;$('select-ready').disabled=!ready.length;
 $('select-ready').textContent=ready.length&&ready.every(s=>selected.has(s.id))?'Clear selection':'Select ready';
 const size=chosen.reduce((n,s)=>n+new TextEncoder().encode(s.raw).length,0);$('export-size').textContent=size?kb(size):'—';
}
function renderExport(){
 const list=$('export-list');list.replaceChildren();
 for(const s of states){
  const m=byId.get(s.id),row=make('div','','module-row'),label=make('label','','slot-check'),check=make('input');
  check.type='checkbox';check.id='export-'+s.id;check.setAttribute('aria-label','Include '+m.name+' in backup');check.disabled=s.status!=='ready';check.checked=s.status==='ready'&&selected.has(s.id);check.onchange=()=>{if(check.checked)selected.add(s.id);else selected.delete(s.id);updateExport()};label.append(check);
  const copy=make('span','','module-copy');copy.append(make('strong',m.name),make('small',s.summary?.text||errorText[s.code]||'Cannot safely validate this local record.'));
  const labelText={ready:'Ready',missing:'Empty',invalid:'Needs review',unavailable:'Unavailable'}[s.status];
  row.append(label,icon(m),copy,make('span',labelText,'badge '+s.status));list.append(row);
 }
 updateExport();
}
function resetPlan(){plan=null;rollbackInitiated=false;$('plan').hidden=true;$('rollback-confirm').disabled=true;$('rollback-confirm').checked=false;$('confirmation').value='';$('apply').disabled=true}
function rescan({initial=false,refreshPreview=true}={}){
 const generation=++scanGeneration;states=scanLocal(registry,storage);if(generation!==scanGeneration)return;
 const ready=states.filter(s=>s.status==='ready').map(s=>s.id);
 if(initial)selected=new Set(ready);else selected=new Set([...selected].filter(id=>ready.includes(id)));
 renderExport();if(refreshPreview&&manifest){resetPlan();choices={};renderPreview()}
}
$('rescan').onclick=()=>{clearNotice();rescan();notice('Device inventory refreshed. No learning records changed.')};
$('select-ready').onclick=()=>{const ready=states.filter(s=>s.status==='ready').map(s=>s.id);selected=ready.every(id=>selected.has(id))?new Set():new Set(ready);renderExport()};
$('download').onclick=()=>{clearNotice();try{
 const fresh=scanLocal(registry,storage);const raw=buildBackup(registry,fresh,[...selected]);download(raw,filename('uc-learning-records'));notice('Backup download started. Keep this private file somewhere safe. No records changed.');
 }catch(e){rescan({refreshPreview:false});report(e)}};

function renderPreview(){
 if(!manifest){$('preview').hidden=true;return}
 try{
 const rows=inspectImport(registry,storage,manifest),list=$('import-list');list.replaceChildren();
 for(const r of rows){
  const m=byId.get(r.id),row=make('article','','preview-row'),info=make('div','','module-info'),compare=make('dl','','compare-stats');
  info.append(make('h3',m.name));compare.append(make('dt','Local'),make('dd',r.localSummary?.text||errorText[r.localCode]||r.localStatus),make('dt','Backup'),make('dd',r.incomingPresent?r.incomingSummary.text:'Original slot absent'));info.append(compare);
  const label=make('label','Restore action','action-field'),select=make('select');select.id='restore-'+r.id;select.setAttribute('aria-label','Restore action for '+m.name);
  const labels={keep:'Keep local',restore:'Restore missing',merge:'Merge safe additions',replace:'Replace local copy',clear:'Clear (restore original absence)'};
  for(const opt of r.options)select.append(new Option(labels[opt],opt));
  if(!r.options.includes(choices[r.id]))choices[r.id]='keep';
  select.value=choices[r.id];select.onchange=()=>{choices[r.id]=select.value;resetPlan();updateChoiceCount()};
  label.append(select);row.append(icon(m),info,label);
  if(r.mergeNote)row.append(make('p',r.mergeNote,'merge-note'));
  else if(r.localStatus==='invalid'||r.localStatus==='unavailable')row.append(make('p','Current record cannot safely be read or backed up. It will not be overwritten.','merge-note'));
  list.append(row);
 }
 $('preview').hidden=false;$('select-missing').disabled=!rows.some(r=>r.options.includes('restore'));updateChoiceCount();
 }catch(e){$('preview').hidden=true;report(e)}
}
function updateChoiceCount(){const n=Object.values(choices).filter(v=>v!=='keep').length;$('choice-count').textContent=n?n+' module action'+(n===1?'':'s')+' selected':'No changes selected';$('prepare').disabled=!n}
$('select-missing').onclick=()=>{try{for(const r of inspectImport(registry,storage,manifest))if(r.options.includes('restore'))choices[r.id]='restore';resetPlan();renderPreview()}catch(e){report(e)}};
let fileEpoch=0;
$('file').onchange=async e=>{
 const ticket=++fileEpoch,file=e.target.files?.[0];clearNotice();manifest=null;choices={};resetPlan();$('preview').hidden=true;$('file-caption').textContent=file?'Validating '+file.name+'…':'No file selected.';
 if(!file)return;
 try{
  if(file.size>MAX_FILE_BYTES)throw new BackupError('file_too_large');
  const raw=await file.text();if(ticket!==fileEpoch)return;
  manifest=parseBackup(registry,raw);
  $('file-caption').textContent=file.name+' · '+manifest.modules.length+' modules · '+new Date(manifest.createdAt).toLocaleString('en-IE')+' · '+manifest.kind;
  renderPreview();notice('Validated backup. Inspect each module; nothing has been restored.');
 }catch(e){if(ticket!==fileEpoch)return;manifest=null;$('file-caption').textContent='Backup was not accepted.';report(e)}
};
$('prepare').onclick=()=>{
 clearNotice();resetPlan();
 try{plan=prepareRestore(registry,storage,manifest,choices);const list=$('plan-list');list.replaceChildren();
  for(const c of plan.changes){const li=make('li');li.append(make('h3',mean(c.id)),make('b',c.action==='clear'?'Restore original absence':c.action==='replace'?'Replace local copy':c.action==='merge'?'Merge safe additions':'Restore missing module'),make('span','Before: '+c.before.text),make('span','After: '+c.after.text),make('span',c.note));list.append(li)}
  $('plan').hidden=false;$('plan-title').focus();$('plan').scrollIntoView({block:'start',behavior:'auto'});
 }catch(e){report(e)}
};
$('cancel-plan').onclick=()=>{resetPlan();notice('Restore plan cancelled. No records changed.')};
$('rollback-download').onclick=()=>{if(!plan)return;try{download(plan.rollback,filename('uc-learning-rollback'));rollbackInitiated=true;$('rollback-confirm').disabled=false;notice('Rollback download started. Confirm you have saved the file before restoring.');updateConfirm()}catch(e){report(e)}};
function updateConfirm(){$('apply').disabled=!(plan&&rollbackInitiated&&$('rollback-confirm').checked&&$('confirmation').value==='RESTORE')}
$('confirmation').oninput=updateConfirm;$('rollback-confirm').onchange=updateConfirm;
$('rollback-again').onclick=()=>{if(lastRollback)download(lastRollback,filename('uc-learning-rollback'))};
$('apply').onclick=()=>{
 if(!plan)return;
 try{
  const result=applyRestore(storage,plan,{confirmation:$('confirmation').value,rollbackSaved:rollbackInitiated&&$('rollback-confirm').checked});
  lastRollback=plan.rollback;$('recovery').hidden=false;resetPlan();choices={};rescan();
  if(result.status==='restored')notice('Restored '+result.changed.length+' local learning module'+(result.changed.length===1?'':'s')+'. Keep your rollback file. No account or cloud records were changed.');
  else if(result.status==='rolled_back')notice('Restore failed; all writes made by this attempt were rolled back. Existing records were kept. Check storage and prepare a new restore.','warning');
  else if(result.status==='partial')notice('Restore could not be fully rolled back. Review '+result.unresolved.map(mean).join(', ')+'. Keep the rollback file. Newer external edits were not overwritten.','error');
  else notice('Restore aborted before any confirmed changes. '+(errorText[result.code]||'Storage could not be verified. Prepare a new restore.'),'error');
  $('status').scrollIntoView({block:'start',behavior:'auto'});
 }catch(e){report(e)}
};
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&plan){e.preventDefault();resetPlan();notice('Restore plan cancelled. No records changed.')}});
async function boot(){
 let scheduler=null;try{if(window.FSRS)scheduler=await makeScheduler(window.FSRS)}catch{}
 registry=createRegistry({academicIds:window.UCAcademicContent?.lessons?.map(x=>x.id)||[],scheduler});
 rescan({initial:true,refreshPreview:false});
 $('rescan').disabled=false;$('file').disabled=false;
 if(!scheduler)notice('Recall’s validator is unavailable in this browser; Recall records will not be exported or restored. Other compatible modules remain available.','warning');
}
boot();
