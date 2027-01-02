import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BadgeCheck, BriefcaseBusiness, Building2, CalendarDays, CheckCircle2, Clock3, FileText, MapPin, Plus, Search, ShieldCheck, Upload, Users, X } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

type ViewMode = 'discover' | 'applications' | 'employer';
type Job = {
  id: string; organization_id: string; title: string; category?: string; description: string; location?: string;
  work_mode?: string; employment_type?: string; salary_min?: number | null; salary_max?: number | null;
  positions?: number; requirements?: string[]; application_deadline?: string | null; created_at?: string;
  organizations?: { id?: string; name?: string; logo_url?: string; verification_status?: string } | null;
};
const BLUE = '#0A66F0';
const STATUS: Record<string,string> = { sent:'Candidatura enviada', exam_pending:'Teste pendente', exam_completed:'Teste concluído', under_review:'Em avaliação', interview:'Entrevista', approved:'Aprovado', rejected:'Não selecionado', hired:'Contratado' };
const modeLabel = (value?:string) => value==='remote'?'Remoto':value==='hybrid'?'Híbrido':'Presencial';
const typeLabel = (value?:string) => ({full_time:'Tempo inteiro',part_time:'Tempo parcial',contract:'Contrato',internship:'Estágio',freelance:'Freelance'}[value||'']||'Tempo inteiro');
const money = (value?:number|null) => value==null?'':Number(value).toLocaleString('pt-AO');
const inputClass = 'w-full min-h-12 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0A66F0] focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400';
const labelClass = 'mb-2 block text-xs font-extrabold uppercase tracking-wide text-slate-600';
const buttonPrimary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0A66F0] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50';
const buttonSecondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-5 py-3 text-sm font-extrabold text-[#0A66F0] transition hover:bg-blue-100 disabled:opacity-50';

export const Employment: React.FC<{ user:any; onOpenAuth:()=>void; onBack?:()=>void }> = ({ user, onOpenAuth, onBack }) => {
 const [view,setView]=useState<ViewMode>('discover');
 const [jobs,setJobs]=useState<Job[]>([]);
 const [orgs,setOrgs]=useState<any[]>([]);
 const [applications,setApplications]=useState<any[]>([]);
 const [ownJobs,setOwnJobs]=useState<Job[]>([]);
 const [employerApps,setEmployerApps]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [search,setSearch]=useState('');
 const [location,setLocation]=useState('');
 const [workMode,setWorkMode]=useState('all');
 const [selectedJob,setSelectedJob]=useState<Job|null>(null);
 const [applyJob,setApplyJob]=useState<Job|null>(null);
 const [cv,setCv]=useState<File|null>(null);
 const [cover,setCover]=useState('');
 const [consent,setConsent]=useState(false);
 const [formError,setFormError]=useState('');
 const [draft,setDraft]=useState({organization_id:'',title:'',category:'Geral',description:'',location:'Angola',work_mode:'onsite',employment_type:'full_time',salary_min:'',salary_max:'',positions:'1',application_deadline:'',requirements:''});

 const refresh=useCallback(async()=>{
  setLoading(true);setFormError('');
  try{
   const jobResult=await supabase.from('employment_jobs').select('*,organizations(id,name,logo_url,verification_status)').eq('status','published').order('created_at',{ascending:false}).limit(100);
   if(jobResult.error)throw jobResult.error;
   setJobs((jobResult.data||[]) as Job[]);
   if(!user?.id){setOrgs([]);setApplications([]);setOwnJobs([]);setEmployerApps([]);return;}
   const [owned,members,apps]=await Promise.all([
    supabase.from('organizations').select('id,name,logo_url,verification_status,verified_until,status').eq('owner_id',user.id).eq('status','active'),
    supabase.from('organization_members').select('organization_id,member_role,membership_status,organizations(id,name,logo_url,verification_status,verified_until,status)').eq('user_id',user.id).eq('membership_status','active').in('member_role',['owner','admin','manager']),
    supabase.from('employment_applications').select('id,status,applied_at,employment_jobs(id,title,location,organizations(name))').eq('candidate_id',user.id).order('applied_at',{ascending:false})
   ]);
   if(owned.error)throw owned.error;if(members.error)throw members.error;if(apps.error)throw apps.error;
   const organizationList=[...(owned.data||[]),...(members.data||[]).map((m:any)=>m.organizations).filter(Boolean)];
   const uniqueOrgs=Array.from(new Map(organizationList.map((o:any)=>[o.id,o])).values());
   setOrgs(uniqueOrgs);setApplications(apps.data||[]);
   const ids=uniqueOrgs.map((o:any)=>o.id);
   if(ids.length){
    const own=await supabase.from('employment_jobs').select('*,organizations(name,logo_url)').in('organization_id',ids).order('created_at',{ascending:false});
    if(own.error)throw own.error;setOwnJobs((own.data||[]) as Job[]);
    const jobIds=(own.data||[]).map((j:any)=>j.id);
    if(jobIds.length){const employer=await supabase.from('employment_applications').select('id,job_id,candidate_id,status,applied_at').in('job_id',jobIds).order('applied_at',{ascending:false});if(employer.error)throw employer.error;setEmployerApps(employer.data||[]);}else setEmployerApps([]);
   }else{setOwnJobs([]);setEmployerApps([]);}
  }catch(error:any){setFormError(error?.message||'Não foi possível carregar os empregos.');}
  finally{setLoading(false);}
 },[user?.id]);

 useEffect(()=>{void refresh();},[refresh]);
 const eligibleOrgs=useMemo(()=>orgs.filter(o=>o.verification_status==='verified'&&(!o.verified_until||new Date(o.verified_until).getTime()>Date.now())),[orgs]);
 const filtered=useMemo(()=>jobs.filter(job=>{
  const text=[job.title,job.category,job.description,job.organizations?.name].join(' ').toLowerCase();
  return text.includes(search.trim().toLowerCase())&&String(job.location||'').toLowerCase().includes(location.trim().toLowerCase())&&(workMode==='all'||job.work_mode===workMode);
 }),[jobs,search,location,workMode]);
 const stats={applications:employerApps.length,new:employerApps.filter(a=>['sent','exam_pending'].includes(a.status)).length,review:employerApps.filter(a=>['exam_completed','under_review'].includes(a.status)).length,hired:employerApps.filter(a=>a.status==='hired').length};
 const publishJob=async(e:React.FormEvent)=>{
  e.preventDefault();setFormError('');
  if(!user?.id){onOpenAuth();return;}
  if(!eligibleOrgs.some(o=>o.id===draft.organization_id))return setFormError('Seleciona uma organização com verificação ativa.');
  if(draft.title.trim().length<3||draft.description.trim().length<20)return setFormError('Preenche o cargo e uma descrição com pelo menos 20 caracteres.');
  setSaving(true);
  try{
   const result=await supabase.from('employment_jobs').insert({
    organization_id:draft.organization_id,created_by:user.id,title:draft.title.trim(),category:draft.category,
    description:draft.description.trim(),location:draft.location.trim()||'Angola',work_mode:draft.work_mode,
    employment_type:draft.employment_type,salary_min:draft.salary_min?Number(draft.salary_min):null,
    salary_max:draft.salary_max?Number(draft.salary_max):null,positions:Math.max(1,Number(draft.positions)||1),
    requirements:draft.requirements.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),
    application_deadline:draft.application_deadline?new Date(draft.application_deadline+'T23:59:59').toISOString():null,status:'published'
   });
   if(result.error)throw result.error;
   setDraft({organization_id:draft.organization_id,title:'',category:'Geral',description:'',location:'Angola',work_mode:'onsite',employment_type:'full_time',salary_min:'',salary_max:'',positions:'1',application_deadline:'',requirements:''});
   setView('employer');await refresh();
  }catch(error:any){setFormError(error?.message||'Não foi possível publicar a vaga.');}
  finally{setSaving(false);}
 };
 const submitApplication=async(e:React.FormEvent)=>{
  e.preventDefault();if(!user?.id){onOpenAuth();return;}
  if(!applyJob||!cv||!consent)return setFormError('Anexa o CV em PDF e autoriza a partilha com a organização.');
  if(cv.type!=='application/pdf'||cv.size>10*1024*1024)return setFormError('O CV deve ser PDF e ter no máximo 10 MB.');
  setSaving(true);setFormError('');
  let uploadedPath='';
  try{
   const safeName=cv.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g,'_').slice(-90);
   uploadedPath=user.id+'/'+Date.now()+'-'+safeName;
   const upload=await supabase.storage.from('employment-cvs').upload(uploadedPath,cv,{contentType:'application/pdf',upsert:false});
   if(upload.error)throw upload.error;
   const result=await supabase.from('employment_applications').insert({job_id:applyJob.id,candidate_id:user.id,cover_letter:cover.trim(),cv_url:uploadedPath,cv_file_name:cv.name,consent_to_share_cv:true,status:'sent'});
   if(result.error){await supabase.storage.from('employment-cvs').remove([uploadedPath]);throw result.error;}
   setApplyJob(null);setCv(null);setCover('');setConsent(false);setFormError('');await refresh();setView('applications');
  }catch(error:any){setFormError(error?.code==='23505'?'Já te candidataste a esta vaga.':error?.message||'Não foi possível enviar a candidatura.');}
  finally{setSaving(false);}
 };
 const changeStatus=async(id:string,status:string)=>{setSaving(true);try{const r=await supabase.from('employment_applications').update({status,updated_at:new Date().toISOString()}).eq('id',id);if(r.error)throw r.error;await refresh();}catch(e:any){setFormError(e?.message||'Não foi possível atualizar a candidatura.');}finally{setSaving(false);}};
 const formatSalary=(job:Job)=>job.salary_min||job.salary_max?((job.salary_min?money(job.salary_min)+' Kz':'')+(job.salary_min&&job.salary_max?' – ':'')+(job.salary_max?money(job.salary_max)+' Kz':'')):'Salário a combinar';
 const tabs:[ViewMode,string][]=[['discover','Encontrar vagas'],['applications','As minhas candidaturas'],['employer','Painel da empresa']];
 return <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
  <div className="mb-7 overflow-hidden rounded-[28px] bg-[#0A66F0] p-6 text-white sm:p-9">
   <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
    <div className="max-w-2xl"><div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[.18em] text-blue-100"><BriefcaseBusiness size={15}/> KONECTA · Carreiras</div><h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">O próximo passo da tua carreira começa aqui.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-blue-50">Descobre oportunidades em organizações angolanas, candidata-te com o teu CV e acompanha cada etapa do recrutamento.</p></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-white/12 px-4 py-3"><div className="text-2xl font-black">{jobs.length}</div><div className="text-xs text-blue-100">Vagas abertas</div></div><div className="rounded-2xl bg-white/12 px-4 py-3"><div className="text-2xl font-black">{eligibleOrgs.length}</div><div className="text-xs text-blue-100">Empresas verificadas</div></div><div className="col-span-2 rounded-2xl bg-white/12 px-4 py-3 sm:col-span-1"><div className="text-2xl font-black">{applications.length}</div><div className="text-xs text-blue-100">As minhas candidaturas</div></div></div>
   </div>
  </div>
  <div className="mb-6 flex gap-2 overflow-x-auto border-b border-slate-200 pb-3">
   {tabs.map(([id,label])=><button key={id} type="button" onClick={()=>{if(!user?.id&&id!=='discover'){onOpenAuth();return;}setView(id);}} className={`min-h-11 shrink-0 rounded-full px-5 text-sm font-extrabold transition ${view===id?'bg-[#0A66F0] text-white':'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`}>{label}</button>)}
  </div>
  {formError&&<div role="alert" className="mb-5 flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700"><span>{formError}</span><button type="button" onClick={()=>setFormError('')} aria-label="Fechar aviso"><X size={16}/></button></div>}
  {view==='discover'&&<>
   <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_220px]">
    <label className="relative block"><span className="sr-only">Pesquisar cargo ou organização</span><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/><input className={inputClass+' pl-11'} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cargo, competência ou organização…"/></label>
    <label><span className="sr-only">Filtrar por localização</span><input className={inputClass} value={location} onChange={e=>setLocation(e.target.value)} placeholder="Província ou município"/></label>
    <div className="flex flex-wrap gap-2 sm:col-span-2">{[['all','Todas'],['onsite','Presencial'],['hybrid','Híbrido'],['remote','Remoto']].map(([id,label])=><button key={id} type="button" onClick={()=>setWorkMode(id)} className={`min-h-10 rounded-full px-4 text-xs font-extrabold ${workMode===id?'bg-blue-50 text-[#0A66F0] ring-1 ring-blue-200':'bg-slate-100 text-slate-600'}`}>{label}</button>)}</div>
   </div>
   {loading?<div className="py-20 text-center text-sm font-semibold text-slate-500">A carregar oportunidades…</div>:filtered.length?<div className="grid gap-4 lg:grid-cols-2">{filtered.map(job=><article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5">
    <div className="flex items-start gap-4"><div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-blue-50 text-[#0A66F0]">{job.organizations?.logo_url?<img src={job.organizations.logo_url} alt="" className="h-full w-full object-cover"/>:<Building2 size={25}/>}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-black text-slate-900">{job.title}</h2>{job.organizations?.verification_status==='verified'&&<BadgeCheck size={17} className="text-[#0A66F0]" aria-label="Organização verificada"/>}</div><p className="mt-1 text-sm font-semibold text-slate-600">{job.organizations?.name||'Organização KONECTA'}</p><div className="mt-3 flex flex-wrap gap-x-3 gap-y-2 text-xs font-semibold text-slate-500"><span className="inline-flex items-center gap-1"><MapPin size={13}/>{job.location||'Angola'}</span><span>{modeLabel(job.work_mode)}</span><span>{typeLabel(job.employment_type)}</span></div></div></div>
    <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">{job.description}</p><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><div><div className="text-sm font-black text-emerald-700">{formatSalary(job)}</div><div className="mt-1 text-xs text-slate-500">{job.positions||1} posição(ões){job.application_deadline?' · Até '+new Date(job.application_deadline).toLocaleDateString('pt-AO'):''}</div></div><div className="flex gap-2"><button type="button" onClick={()=>setSelectedJob(job)} className={buttonSecondary}>Detalhes</button><button type="button" onClick={()=>{if(!user?.id){onOpenAuth();return;}setApplyJob(job);}} className={buttonPrimary}>Candidatar-me</button></div></div>
   </article>)}</div>:<div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><BriefcaseBusiness className="mx-auto text-slate-300" size={38}/><h2 className="mt-3 text-lg font-black text-slate-800">Ainda não há vagas com estes filtros</h2><p className="mt-2 text-sm text-slate-500">Altera a pesquisa ou volta mais tarde para descobrir novas oportunidades.</p></div>}
  </>}
  {view==='applications'&&<section className="space-y-3"><div className="mb-4"><h2 className="text-2xl font-black text-slate-900">As minhas candidaturas</h2><p className="mt-1 text-sm text-slate-500">Acompanha o progresso de cada processo seletivo.</p></div>{loading?<p className="py-12 text-center text-sm text-slate-500">A carregar candidaturas…</p>:applications.length?applications.map(app=><article key={app.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"><div><h3 className="font-black text-slate-900">{app.employment_jobs?.title||'Vaga'}</h3><p className="mt-1 text-sm text-slate-500">{app.employment_jobs?.organizations?.name||'Organização'} · {app.employment_jobs?.location||'Angola'}</p><p className="mt-2 text-xs font-extrabold text-[#0A66F0]">{STATUS[app.status]||app.status}</p></div><span className="text-xs text-slate-400">Enviada em {app.applied_at?new Date(app.applied_at).toLocaleDateString('pt-AO'):'—'}</span></article>):<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Ainda não enviaste candidaturas.</div>}</section>}
  {view==='employer'&&<section className="space-y-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><h2 className="text-2xl font-black text-slate-900">Painel da organização</h2><p className="mt-1 text-sm text-slate-500">Publica oportunidades e acompanha os candidatos.</p></div><span className="text-xs font-bold text-slate-500">{eligibleOrgs.length} organização(ões) verificadas</span></div>
   <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Candidaturas',stats.applications],['Novas',stats.new],['Em avaliação',stats.review],['Contratados',stats.hired]].map(([label,value])=><div key={label} className="rounded-2xl border border-slate-200 bg-white p-4"><div className="text-2xl font-black text-[#0A66F0]">{value}</div><div className="text-xs font-bold text-slate-500">{label}</div></div>)}</div>
   {eligibleOrgs.length===0?<div className="rounded-2xl border border-blue-100 bg-blue-50 p-5"><div className="flex items-center gap-2 font-black text-slate-900"><ShieldCheck className="text-[#0A66F0]"/> Organização verificada necessária</div><p className="mt-2 text-sm leading-6 text-slate-600">Para publicar vagas, precisas de gerir uma organização com verificação ativa. Cria ou solicita a verificação na área de Organizações.</p></div>:<form onSubmit={publishJob} className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7"><div className="mb-5 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-50 text-[#0A66F0]"><Plus size={22}/></div><div><h3 className="text-lg font-black text-slate-900">Criar e publicar vaga</h3><p className="text-xs text-slate-500">A vaga ficará associada à organização escolhida.</p></div></div>
    <div className="grid gap-4 sm:grid-cols-2"><label className="sm:col-span-2"><span className={labelClass}>Organização</span><select required className={inputClass} value={draft.organization_id} onChange={e=>setDraft(v=>({...v,organization_id:e.target.value}))}><option value="">Seleciona uma organização verificada</option>{eligibleOrgs.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label><label><span className={labelClass}>Cargo / título</span><input required className={inputClass} value={draft.title} onChange={e=>setDraft(v=>({...v,title:e.target.value}))} placeholder="Ex.: Técnico de informática"/></label><label><span className={labelClass}>Área profissional</span><input className={inputClass} value={draft.category} onChange={e=>setDraft(v=>({...v,category:e.target.value}))} placeholder="Tecnologia, saúde…"/></label><label className="sm:col-span-2"><span className={labelClass}>Descrição e responsabilidades</span><textarea required minLength={20} rows={4} className={inputClass+' resize-y'} value={draft.description} onChange={e=>setDraft(v=>({...v,description:e.target.value}))} placeholder="Descreve as funções, responsabilidades e o perfil procurado…"/></label><label><span className={labelClass}>Localização</span><input className={inputClass} value={draft.location} onChange={e=>setDraft(v=>({...v,location:e.target.value}))} placeholder="Luanda, Viana…"/></label><label><span className={labelClass}>Número de vagas</span><input type="number" min="1" className={inputClass} value={draft.positions} onChange={e=>setDraft(v=>({...v,positions:e.target.value}))}/></label><label><span className={labelClass}>Modalidade</span><select className={inputClass} value={draft.work_mode} onChange={e=>setDraft(v=>({...v,work_mode:e.target.value}))}><option value="onsite">Presencial</option><option value="hybrid">Híbrido</option><option value="remote">Remoto</option></select></label><label><span className={labelClass}>Tipo de contrato</span><select className={inputClass} value={draft.employment_type} onChange={e=>setDraft(v=>({...v,employment_type:e.target.value}))}><option value="full_time">Tempo inteiro</option><option value="part_time">Tempo parcial</option><option value="contract">Contrato</option><option value="internship">Estágio</option><option value="freelance">Freelance</option></select></label><label><span className={labelClass}>Salário mínimo (Kz)</span><input type="number" min="0" className={inputClass} value={draft.salary_min} onChange={e=>setDraft(v=>({...v,salary_min:e.target.value}))} placeholder="Opcional"/></label><label><span className={labelClass}>Salário máximo (Kz)</span><input type="number" min="0" className={inputClass} value={draft.salary_max} onChange={e=>setDraft(v=>({...v,salary_max:e.target.value}))} placeholder="Opcional"/></label><label><span className={labelClass}>Prazo de candidatura</span><input type="date" min={new Date().toISOString().slice(0,10)} className={inputClass} value={draft.application_deadline} onChange={e=>setDraft(v=>({...v,application_deadline:e.target.value}))}/></label><label className="sm:col-span-2"><span className={labelClass}>Requisitos (um por linha)</span><textarea rows={3} className={inputClass+' resize-y'} value={draft.requirements} onChange={e=>setDraft(v=>({...v,requirements:e.target.value}))} placeholder="Formação académica…&#10;Experiência profissional…"/></label></div>
    <button type="submit" disabled={saving} className={buttonPrimary+' mt-5 w-full sm:w-auto'}>{saving?'A publicar…':'Publicar vaga'}</button>
   </form>}
   {ownJobs.length>0&&<div><h3 className="mb-3 text-lg font-black text-slate-900">Vagas da tua organização</h3><div className="space-y-2">{ownJobs.map(job=><div key={job.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"><div><p className="font-extrabold text-slate-900">{job.title}</p><p className="mt-1 text-xs text-slate-500">{job.organizations?.name} · {job.location}</p></div><span className="text-xs font-bold text-slate-500">{employerApps.filter(a=>a.job_id===job.id).length} candidatura(s)</span></div>)}</div></div>}
   {employerApps.length>0&&<div><h3 className="mb-3 text-lg font-black text-slate-900">Candidatos recentes</h3><div className="space-y-2">{employerApps.slice(0,12).map(app=><div key={app.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-extrabold text-slate-900">{ownJobs.find(j=>j.id===app.job_id)?.title||'Candidatura'}</p><p className="mt-1 text-xs text-slate-500">Recebida em {new Date(app.applied_at).toLocaleDateString('pt-AO')} · {STATUS[app.status]||app.status}</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>changeStatus(app.id,'under_review')} disabled={saving} className={buttonSecondary}>Em análise</button><button type="button" onClick={()=>changeStatus(app.id,'interview')} disabled={saving} className={buttonSecondary}>Entrevista</button><button type="button" onClick={()=>changeStatus(app.id,'approved')} disabled={saving} className={buttonSecondary}>Aprovar</button></div></div>)}</div></div>}
  </section>}
  {selectedJob&&<div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/55 p-4" role="dialog" aria-modal="true" aria-label="Detalhes da vaga" onClick={()=>setSelectedJob(null)}><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><h2 className="text-2xl font-black text-slate-900">{selectedJob.title}</h2><p className="mt-1 text-sm text-slate-500">{selectedJob.organizations?.name} · {selectedJob.location}</p></div><button type="button" onClick={()=>setSelectedJob(null)} aria-label="Fechar detalhes"><X/></button></div><p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-700">{selectedJob.description}</p><div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-slate-600">{[modeLabel(selectedJob.work_mode),typeLabel(selectedJob.employment_type),formatSalary(selectedJob)].map(x=><span key={x} className="rounded-full bg-slate-100 px-3 py-2">{x}</span>)}</div>{selectedJob.requirements?.length?<div className="mt-5"><h3 className="font-black text-slate-900">Requisitos</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{selectedJob.requirements.map((r,i)=><li key={i}>{r}</li>)}</ul></div>:null}<button type="button" className={buttonPrimary+' mt-6 w-full'} onClick={()=>{setSelectedJob(null);if(!user?.id){onOpenAuth();return;}setApplyJob(selectedJob);}}>Candidatar-me</button></div></div>}
  {applyJob&&<div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/55 p-4" role="dialog" aria-modal="true" aria-label="Candidatura" onClick={()=>{if(!saving)setApplyJob(null);}}><form onSubmit={submitApplication} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-start justify-between"><div><h2 className="text-xl font-black text-slate-900">Candidatar-me</h2><p className="mt-1 text-sm text-slate-500">{applyJob.title} · {applyJob.organizations?.name}</p></div><button type="button" onClick={()=>setApplyJob(null)} aria-label="Fechar candidatura" disabled={saving}><X/></button></div><label className="mt-5 block"><span className={labelClass}>CV em PDF (máximo 10 MB)</span><input type="file" accept="application/pdf,.pdf" onChange={e=>setCv(e.target.files?.[0]||null)} className="block w-full rounded-xl border border-slate-200 p-3 text-sm"/></label><label className="mt-4 block"><span className={labelClass}>Mensagem de apresentação (opcional)</span><textarea rows={4} className={inputClass+' resize-y'} value={cover} onChange={e=>setCover(e.target.value)} placeholder="Apresenta brevemente a tua experiência…"/></label><label className="mt-4 flex items-start gap-3 text-sm text-slate-600"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#0A66F0]"/><span>Autorizo a partilha do meu CV e dos dados desta candidatura com a organização responsável pela vaga.</span></label><button type="submit" disabled={saving||!cv||!consent} className={buttonPrimary+' mt-5 w-full'}>{saving?'A enviar candidatura…':'Enviar candidatura'}</button></form></div>}
 </div>;
};
