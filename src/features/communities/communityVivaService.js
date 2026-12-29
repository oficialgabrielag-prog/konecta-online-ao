const TABLES={radar:'community_needs',missions:'community_missions',talents:'community_talents',assembly:'community_proposals',impact:'community_impact_records',resources:'community_resources'};
export async function loadCommunityViva(supabase,communityId){
 const pairs=await Promise.all(Object.entries(TABLES).map(async([k,t])=>{const select=k==='assembly'?'*,community_vote_options(*)':'*';const{data,error}=await supabase.from(t).select(select).eq('community_id',communityId).order('created_at',{ascending:false}).limit(60);if(error)throw error;return[k,data||[]];}));
 const missions=pairs.find(([k])=>k==='missions')?.[1]||[];const ids=missions.map(x=>x.id);
 const q=ids.length?await supabase.from('community_tasks').select('*').in('mission_id',ids).order('created_at',{ascending:true}):{data:[],error:null};if(q.error)throw q.error;
 return{...Object.fromEntries(pairs),tasks:q.data||[]};
}
export async function createCommunityVivaItem(supabase,kind,communityId,userId,values){
 const table=TABLES[kind];if(!table)throw new Error('Área inválida.');const key=kind==='resources'?'owner_id':kind==='talents'?'user_id':'creator_id';
 const{data,error}=await supabase.from(table).insert({community_id:communityId,[key]:userId,...values}).select('*').single();if(error)throw error;if(kind==='assembly'){const{error:optionError}=await supabase.from('community_vote_options').insert([{proposal_id:data.id,label:'A favor',position:0},{proposal_id:data.id,label:'Contra',position:1}]);if(optionError)throw optionError;}return data;
}
export async function joinCommunityMission(supabase,missionId,userId){const{error}=await supabase.from('community_mission_members').upsert({mission_id:missionId,user_id:userId,role:'participant',status:'active'},{onConflict:'mission_id,user_id'});if(error)throw error;}
export async function createCommunityTask(supabase,missionId,userId,title){const{data,error}=await supabase.from('community_tasks').insert({mission_id:missionId,created_by:userId,title}).select('*').single();if(error)throw error;return data;}
export async function runCommunityAssistant(supabase,communityId,userId,data){
 const openTasks=(data.tasks||[]).filter(x=>x.status!=='done');const suggestions=[];
 if((data.radar||[]).length)suggestions.push('Reveja as necessidades abertas e transforme as prioritárias em missões.');
 if((data.missions||[]).length)suggestions.push('Confirme responsáveis e prazos das missões em curso.');
 if(openTasks.length)suggestions.push(openTasks.length+' tarefas ainda estão por concluir; verifique se existem bloqueios.');
 const output={suggestions,mode:'rules_assisted',generated_at:new Date().toISOString()};
 const{error}=await supabase.from('community_agent_runs').insert({community_id:communityId,requested_by:userId,action:'community_health_check',input:{needs:(data.radar||[]).length,missions:(data.missions||[]).length,open_tasks:openTasks.length},output,status:'completed',requires_approval:true,completed_at:new Date().toISOString()});if(error)throw error;return output;
}

export async function voteCommunityProposal(supabase,proposalId,optionId,userId){const{error}=await supabase.from('community_votes').insert({proposal_id:proposalId,option_id:optionId,voter_id:userId});if(error)throw error;}
export async function requestCommunityResource(supabase,resourceId,userId){const{error}=await supabase.from('community_resource_requests').insert({resource_id:resourceId,requester_id:userId,quantity:1});if(error)throw error;}

export async function setCommunityTaskStatus(supabase,taskId,status){const{error}=await supabase.from('community_tasks').update({status,updated_at:new Date().toISOString()}).eq('id',taskId);if(error)throw error;}
