import React,{useRef,useState}from'react';
import{ImagePlus,Vote,EyeOff,Smile,Send,X,Plus}from'lucide-react';
import{uploadToCloudinary}from'../lib/cloudinary';
import{supabase}from'../lib/supabaseClient';

const FEELINGS=[['😊','Feliz'],['❤️','Grato'],['🔥','Motivado'],['🤔','Pensativo'],['😔','Triste'],['🎉','Celebrando'],['💪','Determinado'],['🙏','Esperançoso']];
export const CommunityComposerEnhancements:React.FC<{communityId:string;user:any;onCreated:()=>void}> = ({communityId,user,onCreated})=>{
 const[body,setBody]=useState(''),[feeling,setFeeling]=useState(''),[anonymous,setAnonymous]=useState(false),[poll,setPoll]=useState(false),[question,setQuestion]=useState(''),[options,setOptions]=useState(['','']),[image,setImage]=useState<File|null>(null),[preview,setPreview]=useState(''),[busy,setBusy]=useState(false);
 const input=useRef<HTMLInputElement>(null);
 const reset=()=>{setBody('');setFeeling('');setAnonymous(false);setPoll(false);setQuestion('');setOptions(['','']);setImage(null);setPreview('');if(input.current)input.current.value='';};
 const publish=async()=>{
  if(!user?.id||busy)return;
  const clean=body.trim(),choices=options.map(x=>x.trim()).filter(Boolean);
  if(!clean&&!image&&!poll)return;
  if(poll&&(question.trim().length<4||choices.length<2)){alert('Adiciona uma pergunta e pelo menos duas opções.');return;}
  setBusy(true);
  try{
   let imageUrl='';
   if(image)imageUrl=await uploadToCloudinary(image,undefined,{kind:'post',userId:user.id});
   const message=[feeling?FEELINGS.find(x=>x[1]===feeling)?.[0]+' '+feeling+' · ':'',clean].join('');
   const{data:post,error}=await supabase.from('posts').insert({author_id:user.id,community_id:communityId,body:message,status:'review',visibility:'public',is_anonymous:anonymous}).select('id').single();
   if(error)throw error;
   if(imageUrl){const{error:mediaError}=await supabase.from('post_media').insert({post_id:post.id,media_url:imageUrl,media_type:'image',position:0,storage_provider:'cloudinary'});if(mediaError)throw mediaError;}
   if(poll){const{data:pollRow,error:pollError}=await supabase.from('post_polls').insert({post_id:post.id,question:question.trim(),allow_multiple:false}).select('id').single();if(pollError)throw pollError;const{error:optionsError}=await supabase.from('poll_options').insert(choices.map((option_text,position)=>({poll_id:pollRow.id,option_text,position})));if(optionsError)throw optionsError;}
   reset();onCreated();
  }catch(e:any){alert(e?.message||'Não foi possível publicar.');}
  finally{setBusy(false);}
 };
 return <section className="rounded-2xl border border-[#E7ECF3] bg-white p-4 shadow-[0_2px_12px_rgba(16,24,40,.04)] space-y-3">
  <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-full bg-[#EAF2FF] flex items-center justify-center text-[#0866FF] font-black">{anonymous?'A':(user?.user_metadata?.full_name||'U').slice(0,1).toUpperCase()}</div><textarea value={body} onChange={e=>setBody(e.target.value)} rows={2} placeholder="Partilha uma ideia com a comunidade…" className="min-h-[58px] flex-1 resize-none rounded-xl bg-[#F6F8FB] px-3 py-3 text-sm text-[#17202B] outline-none focus:ring-2 focus:ring-[#0866FF]/20"/></div>
  {preview&&<div className="relative w-full overflow-hidden rounded-xl"><img src={preview} alt="Pré-visualização" className="max-h-64 w-full object-cover"/><button type="button" onClick={()=>{setImage(null);setPreview('')}} className="absolute right-2 top-2 rounded-full bg-black/60 p-2 text-white"><X size={16}/></button></div>}
  {feeling&&<div className="inline-flex rounded-full bg-[#EEF5FF] px-3 py-1.5 text-xs font-bold text-[#0866FF]">A sentir: {FEELINGS.find(x=>x[1]===feeling)?.[0]} {feeling}<button onClick={()=>setFeeling('')} className="ml-2">×</button></div>}
  {poll&&<div className="rounded-xl border border-[#DCE8F8] bg-[#F8FBFF] p-3 space-y-2"><div className="flex items-center gap-2 text-sm font-bold text-[#17202B]"><Vote size={17} className="text-[#0866FF]"/> Enquete da comunidade</div><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Qual é a tua pergunta?" className="w-full rounded-lg border border-[#E1E7F0] bg-white px-3 py-2 text-sm"/>{options.map((v,i)=><div key={i} className="flex gap-2"><input value={v} onChange={e=>setOptions(prev=>prev.map((x,j)=>i===j?e.target.value:x))} placeholder={'Opção '+(i+1)} className="min-w-0 flex-1 rounded-lg border border-[#E1E7F0] bg-white px-3 py-2 text-sm"/>{options.length>2&&<button onClick={()=>setOptions(prev=>prev.filter((_,j)=>j!==i))} className="p-2 text-slate-400"><X size={16}/></button>}</div>)}{options.length<6&&<button onClick={()=>setOptions(prev=>[...prev,''])} className="inline-flex items-center gap-1 text-xs font-bold text-[#0866FF]"><Plus size={14}/> Adicionar opção</button>}</div>}
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF1F5] pt-3">
   <div className="flex flex-wrap items-center gap-1">
    <input ref={input} type="file" accept="image/*" className="hidden" onChange={e=>{const f=e.target.files?.[0];if(f){setImage(f);setPreview(URL.createObjectURL(f));}}}/>
    <button type="button" onClick={()=>input.current?.click()} title="Adicionar fotografia" className="rounded-xl p-2.5 text-[#0866FF] hover:bg-[#EEF5FF]"><ImagePlus size={19}/></button>
    <button type="button" onClick={()=>setPoll(v=>!v)} title="Criar enquete" className={'rounded-xl p-2.5 '+(poll?'bg-[#EEF5FF] text-[#0866FF]':'text-slate-500 hover:bg-slate-50')}><Vote size={19}/></button>
    <div className="relative group"><button type="button" title="Adicionar sentimento" className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-50"><Smile size={19}/></button><div className="absolute bottom-full left-0 z-20 mb-2 hidden w-52 grid-cols-4 gap-1 rounded-xl border border-slate-100 bg-white p-2 shadow-xl group-focus-within:grid group-hover:grid">{FEELINGS.map(([emoji,label])=><button key={label} type="button" onClick={()=>setFeeling(label)} title={label} className="rounded-lg p-2 text-lg hover:bg-blue-50">{emoji}</button>)}</div></div>
    <button type="button" onClick={()=>setAnonymous(v=>!v)} title="Modo anónimo" className={'rounded-xl p-2.5 '+(anonymous?'bg-[#EEF5FF] text-[#0866FF]':'text-slate-500 hover:bg-slate-50')}><EyeOff size={19}/></button>
   </div>
   <button type="button" onClick={publish} disabled={busy||(!body.trim()&&!image&&!poll)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#0866FF] px-5 text-sm font-extrabold text-white shadow-sm disabled:opacity-50">{busy?'A publicar…':<>Publicar <Send size={15}/></>}</button>
  </div>
  {anonymous&&<p className="text-[11px] text-[#667085]">A tua identidade fica oculta na publicação; a conta continua registada para moderação e segurança.</p>}
 </section>
};
