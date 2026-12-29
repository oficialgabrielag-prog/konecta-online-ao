const TABLES={radar:'community_needs',missions:'community_missions',talents:'community_talents',assembly:'community_proposals',impact:'community_impact_records',resources:'community_resources'};
export async function loadCommunityViva(supabase,communityId){
 const pairs=await Promise.all(Object.entries(TABLES).map(async([k,t])=>{const select=k==='assembly'?'*,community_vote_options(*)':'*';const{data,error}=await supabase.from(t).select(select).eq('community_id',communityId).order('created_at',{ascending:false}).limit(60);if(error)throw error;return[k,data||[]];}));
 const missions=pairs.find(([k])=>k==='missions')?.[1]||[],ids=missions.map(x=>x.id);
 const q=ids.length?await supabase.from('community_tasks').select('*').in('mission_id',ids).order('created_at',{ascending:true}):{data:[],error:null};if(q.error)throw q.error;
 const resources=pairs.find(([k])=>k==='resources')?.[1]||[],resourceIds=resources.map(x=>x.id);
 const requests=resourceIds.length?await supabase.from('community_resource_requests').select('*').in('resource_id',resourceIds).order('created_at',{ascending:false}).limit(100):{data:[],error:null};
 if(requests.error)throw requests.error;
 return{...Object.fromEntries(pairs),tasks:q.data||[],requests:requests.data||[]};
}
export async function createCommunityVivaItem(supabase,kind,communityId,userId,values){
 const table=TABLES[kind];if(!table)throw new Error('Área inválida.');const key=kind==='resources'?'owner_id':kind==='talents'?'user_id':'creator_id';
 const{data,error}=await supabase.from(table).insert({community_id:communityId,[key]:userId,...values}).select('*').single();if(error)throw error;
 if(kind==='assembly'){const{error:optionError}=await supabase.from('community_vote_options').insert([{proposal_id:data.id,label:'A favor',position:0},{proposal_id:data.id,label:'Contra',position:1}]);if(optionError){await supabase.from(table).delete().eq('id',data.id).eq('community_id',communityId);throw optionError;}}
 return data;
}
export async function joinCommunityMission(supabase,missionId,userId){const{error}=await supabase.from('community_mission_members').upsert({mission_id:missionId,user_id:userId,role:'participant',status:'active'},{onConflict:'mission_id,user_id'});if(error)throw error;}
export async function createCommunityTask(supabase,missionId,userId,title){const clean=String(title||'').trim();if(clean.length<3)throw new Error('A tarefa deve ter pelo menos 3 caracteres.');const{data,error}=await supabase.from('community_tasks').insert({mission_id:missionId,created_by:userId,title:clean,status:'todo',priority:'normal'}).select('*').single();if(error)throw error;return data;}
export async function runCommunityAssistant(supabase,communityId,force=false){const{data,error}=await supabase.functions.invoke('community-viva-agent',{body:{community_id:communityId,force}});if(error)throw error;if(!data?.ok)throw new Error(data?.error||'Agente indisponível.');return data;}
export async function voteCommunityProposal(supabase,proposalId,optionId,userId){const{error}=await supabase.from('community_votes').insert({proposal_id:proposalId,option_id:optionId,voter_id:userId});if(error)throw error;}
export async function requestCommunityResource(supabase,resourceId,userId,quantity=1,message=''){const amount=Math.max(1,Math.min(999,Number(quantity)||1));const{error}=await supabase.from('community_resource_requests').insert({resource_id:resourceId,requester_id:userId,quantity:amount,message:String(message||'').trim()||null,status:'requested'});if(error)throw error;}
export async function setCommunityTaskStatus(supabase,taskId,status){if(!['todo','in_progress','blocked','done','cancelled'].includes(status))throw new Error('Estado de tarefa inválido.');const{error}=await supabase.from('community_tasks').update({status,updated_at:new Date().toISOString()}).eq('id',taskId);if(error)throw error;}
export async function updateCommunityVivaItem(supabase,kind,id,values){const table=TABLES[kind];if(!table)throw new Error('Área inválida.');const payload=kind==='impact'?values:{...values,updated_at:new Date().toISOString()};const{error}=await supabase.from(table).update(payload).eq('id',id);if(error)throw error;}
export async function updateCommunityResourceRequest(supabase,id,status){const{error}=await supabase.from('community_resource_requests').update({status,updated_at:new Date().toISOString()}).eq('id',id);if(error)throw error;}
