
function rankAutonomousRecommendations(rows, followedIds = new Set()) {
  const now = Date.now();
  const score = post => {
    const ageHours = Math.max(0, (now - Date.parse(post.created_at || now)) / 3600000);
    const freshness = Math.max(0, 36 - ageHours) / 3;
    const engagement = Math.log1p(Number(post.likes_count || 0)) * 2.2 + Math.log1p(Number(post.comments_count || 0)) * 3;
    const relationship = followedIds.has(post.author_id) ? 4 : 0;
    const media = post.video_url || post.image_url ? 1.2 : 0;
    return freshness + engagement + relationship + media;
  };
  const ranked = [...rows].sort((a,b)=>score(b)-score(a));
  const authorUse = new Map();
  return ranked.map(post => {
    const count = authorUse.get(post.author_id) || 0;
    authorUse.set(post.author_id, count + 1);
    return { ...post, recommendation_score: score(post), recommendation_reason: count ? 'Mais descobertas de autores diferentes' : 'Relevância, novidade e interação' };
  }).sort((a,b)=>(b.recommendation_score-(authorUse.get(b.author_id)>1?1.5:0))-(a.recommendation_score-(authorUse.get(a.author_id)>1?1.5:0)));
}

export function createExploreController({ supabase, Alert, state }) {
  const { session, posts, profiles, exploreLastY, setExploreTabsVisible, exploreQuery, exploreCategory, setExploreCategory, setExploreItems, exploreHasMore, setExploreHasMore, setExploreLoadingMore, exploreCursorRef, exploreLoadingMoreRef, setPeople, setPeopleLoading, peopleNearbyOnly, setFollowingIds, myProfile, videos, communities, projects, organizations } = state;
  const loadPeople = async () => {
    if (!session?.user?.id) return;
    setPeopleLoading(true);
    try {
      const [{ data, error }, { data: follows, error: followError }] = await Promise.all([
        supabase.rpc('get_konecta_friend_suggestions', { p_limit: 12 }),
        supabase.from('follows').select('following_id').eq('follower_id', session.user.id)
      ]);
      if (error) throw error;
      if (followError) throw followError;
      setPeople((data || []).map(person => ({ ...person, kind: 'Pessoa', title: person.display_name || person.username || 'Membro KONECTA', subtitle: person.recommendation_reason || 'Sugestão da rede KONECTA' })));
      setFollowingIds((follows || []).map(f => f.following_id));
      if (supabase?.functions?.invoke && data?.length) {
        void supabase.functions.invoke('neuralfeed', { body: { action: 'friend_suggestion_push' } })
          .catch(error => console.warn('[KONECTA Discovery Push]', error?.message || error));
      }
    } catch (error) {
      console.warn('[KONECTA Discovery Agent] Sugestões dinâmicas:', error?.message || error);
      setPeople([]);
    } finally {
      setPeopleLoading(false);
    }
  };

  const loadExploreCategory = async (category = exploreCategory, term = exploreQuery, useNearby = peopleNearbyOnly) => {
    if (!session?.user?.id) return;
    setExploreCategory(category);setExploreTabsVisible(true);exploreLastY.current=0;exploreCursorRef.current=null;setExploreHasMore(false);
    setPeopleLoading(true);
    const clean = String(term || '').trim().replace(/[%,()]/g, '');
    try {
      let rows = [];
      if (category === 'Pessoas') {
        let q = supabase.from('profiles').select('user_id,display_name,username,avatar_url,province,municipality,is_verified,created_at').neq('user_id', session.user.id).eq('visibility','public').eq('account_status','active').order('created_at',{ascending:false}).order('user_id',{ascending:false}).limit(40);
        if (useNearby) {
          if (myProfile?.municipality) q = q.eq('municipality', myProfile.municipality);
          else if (myProfile?.province) q = q.eq('province', myProfile.province);
          else throw new Error('Para usar sugestões por localização, adiciona primeiro a tua província ou município no perfil. A localização é opcional e não é recolhida pelo GPS.');
        }
        if (clean) q = q.or('display_name.ilike.%' + clean + '%,username.ilike.%' + clean + '%');
        const {data,error} = await q;
        if (error) throw error;
        const candidates = data || [];
        const peopleTail = candidates[candidates.length - 1];
        exploreCursorRef.current = peopleTail?.created_at && peopleTail?.user_id ? { created_at: peopleTail.created_at, user_id: peopleTail.user_id } : null;
        setExploreHasMore(candidates.length === 40);
        const candidateIds = candidates.map(x=>x.user_id).filter(Boolean);
        const [followersRes, followingRes] = await Promise.all([
          candidateIds.length ? supabase.from('follows').select('follower_id,following_id').in('following_id',candidateIds) : Promise.resolve({data:[]}),
          supabase.from('follows').select('following_id').eq('follower_id',session.user.id)
        ]);
        if (followersRes.error) throw followersRes.error;
        if (followingRes.error) throw followingRes.error;
        const myFollowing = new Set((followingRes.data||[]).map(x=>x.following_id));
        const social = {};
        (followersRes.data||[]).forEach(edge=>{
          const entry=social[edge.following_id]||(social[edge.following_id]={followers:0,mutual:0});
          entry.followers+=1;
          if(myFollowing.has(edge.follower_id)) entry.mutual+=1;
        });
        rows = candidates.map(x => ({...x,kind:'Pessoa',followers_count:social[x.user_id]?.followers||0,mutual_count:social[x.user_id]?.mutual||0,title:x.display_name || x.username || 'Membro KONECTA',subtitle:[x.username?'@'+x.username:null,[x.municipality,x.province].filter(Boolean).join(', ')||null].filter(Boolean).join(' · ')||'Membro da comunidade'}));
        const {data:follows} = await supabase.from('follows').select('following_id').eq('follower_id',session.user.id);
        setFollowingIds((follows || []).map(x=>x.following_id));
      } else if (['Publicações','Tendências','Para ti'].includes(category)) {
        const result=await supabase.from('posts').select('id,body,author_id,created_at,status,music_track_id').eq('status','published').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(40);
        if(result.error)throw result.error;
        const initialRows=result.data||[],tail=initialRows[initialRows.length-1];exploreCursorRef.current=tail?.created_at&&tail?.id?{created_at:tail.created_at,id:tail.id}:null;setExploreHasMore(initialRows.length===40);
        const ids=initialRows.map(x=>x.id);
        const [mediaRes,videoRes,reactionRes,commentRes]=await Promise.all([
          ids.length?supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',ids).order('position',{ascending:true}):Promise.resolve({data:[]}),
          ids.length?supabase.from('videos').select('post_id,video_url,thumbnail_url,status').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]}),
          ids.length?supabase.from('post_reactions').select('post_id').in('post_id',ids):Promise.resolve({data:[]}),
          ids.length?supabase.from('post_comments').select('post_id').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]})
        ]);
        const mediaMap={};(mediaRes.data||[]).forEach(m=>{if(m.media_type==='image'&&!mediaMap[m.post_id])mediaMap[m.post_id]=m.media_url;});
        const videoMap={};(videoRes.data||[]).forEach(v=>videoMap[v.post_id]=v);
        const reactionCounts={},commentCounts={};
        (reactionRes.data||[]).forEach(row=>{reactionCounts[row.post_id]=(reactionCounts[row.post_id]||0)+1;});
        (commentRes.data||[]).forEach(row=>{commentCounts[row.post_id]=(commentCounts[row.post_id]||0)+1;});
        const authorIds=[...new Set((result.data||[]).map(x=>x.author_id).filter(Boolean))];
        const authorRes=authorIds.length?await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').in('user_id',authorIds):{data:[]};
        const authorMap={};(authorRes.data||[]).forEach(x=>authorMap[x.user_id]=x);
        rows=(result.data||[]).map(x=>{const video=videoMap[x.id]||null;return {...x,image_url:mediaMap[x.id]||null,video_url:video?.video_url||null,thumbnail_url:video?.thumbnail_url||mediaMap[x.id]||null,isVideo:!!video?.video_url,likes_count:reactionCounts[x.id]||0,comments_count:commentCounts[x.id]||0,author:authorMap[x.author_id]||{},kind:'Publicação',title:x.body||'Publicação KONECTA',subtitle:authorMap[x.author_id]?.display_name||'Membro KONECTA'};});
        if(category==='Tendências' || category==='Para ti'){
          const {data:followRows,error:followError}=await supabase.from('follows').select('following_id').eq('follower_id',session.user.id);
          if(followError)throw followError;
          const followed=new Set((followRows||[]).map(x=>x.following_id));
          rows=rankAutonomousRecommendations(rows,followed);
        }
        if(category==='Para ti'){
          const {data:followRows,error:followError}=await supabase.from('follows').select('following_id').eq('follower_id',session.user.id);
          if(followError)throw followError;
          const followed=new Set((followRows||[]).map(x=>x.following_id));
          rows.sort((a,b)=>{
            const score=x=>(followed.has(x.author_id)?5:0)+Number(x.likes_count||0)*2+Number(x.comments_count||0);
            return score(b)-score(a);
          });
        }
      } else if (category === 'Ideias') {
        const result = await supabase.from('ideas').select('id,title,description,category,image_url,cover_url,author_id,status,created_at').order('created_at',{ascending:false}).limit(40);
        if (result.error) throw result.error;
        rows = (result.data || []).filter(x => ['approved','published','open','active'].includes(String(x.status||'').toLowerCase())).map(x=>({...x,kind:'Ideia',title:x.title,subtitle:x.category||'Ideia da comunidade'}));
      } else if (category === 'Vídeos') {
        const result = await supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').eq('status','published').order('created_at',{ascending:false}).limit(40);
        if (result.error) throw result.error;
        rows = result.data || [];
        const ids=[...new Set(rows.map(x=>x.author_id).filter(Boolean))];
        const prof=ids.length?await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').in('user_id',ids):{data:[]};
        const map={};(prof.data||[]).forEach(x=>map[x.user_id]=x);
        const postsIds=[...new Set(rows.map(x=>x.post_id).filter(Boolean))];
        const postRes=postsIds.length?await supabase.from('posts').select('id,body').in('id',postsIds):{data:[]};
        const captions={};(postRes.data||[]).forEach(x=>captions[x.id]=x.body||'');
        const trackIds=[...new Set(rows.map(x=>x.music_track_id).filter(Boolean))];
        const tracks=trackIds.length?await supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').in('id',trackIds):{data:[]};
        const trackMap={};(tracks.data||[]).forEach(t=>trackMap[t.id]=t);
        rows=rows.map(x=>({...x,author:map[x.author_id]||{},music_track:trackMap[x.music_track_id]||null,kind:'Vídeo',title:captions[x.post_id]||'Vídeo KONECTA',subtitle:map[x.author_id]?.display_name||'Membro KONECTA'}));
      } else if (category === 'Comunidades') {
        const result=await supabase.from('communities').select('id,name,description,slug,avatar_url,cover_url,created_at').order('created_at',{ascending:false}).limit(40);
        if(result.error)throw result.error;
        rows=(result.data||[]).map(x=>({...x,kind:'Comunidade',title:x.name,subtitle:x.description||'Comunidade KONECTA'}));
      } else if (category === 'Projetos') {
        const result=await supabase.from('projects').select('id,title,description,category,status,cover_url,created_at').order('created_at',{ascending:false}).limit(40);
        if(result.error)throw result.error;
        rows=(result.data||[]).filter(x=>!x.status||['active','approved','published'].includes(String(x.status).toLowerCase())).map(x=>({...x,kind:'Projeto',subtitle:x.category||'Projeto da comunidade'}));
      } else if (category === 'Organizações') {
        const result=await supabase.from('organizations').select('id,name,description,category,logo_url,cover_url,created_at,status').order('created_at',{ascending:false}).limit(40);
        if(result.error)throw result.error;
        rows=(result.data||[]).filter(x=>!x.status||['active','approved','published'].includes(String(x.status).toLowerCase())).map(x=>({...x,kind:'Organização',title:x.name,subtitle:x.category||'Organização KONECTA'}));
      }
      if(clean && category!=='Pessoas') rows=rows.filter(x=>String(x.title||'').toLowerCase().includes(clean.toLowerCase())||String(x.subtitle||'').toLowerCase().includes(clean.toLowerCase())||String(x.description||'').toLowerCase().includes(clean.toLowerCase()));
      setExploreItems(rows);
    } catch(error) {
      Alert.alert('Explorar',error?.message||'Não foi possível carregar os conteúdos.');
      setExploreItems([]);
    } finally { setPeopleLoading(false); }
  };

  const loadMoreExplorePublications = async () => {
    if(!exploreHasMore||exploreLoadingMoreRef.current||!exploreCursorRef.current)return;
    exploreLoadingMoreRef.current=true;setExploreLoadingMore(true);const cursor=exploreCursorRef.current;
    try{
      if (exploreCategory === 'Pessoas') {
        let query = supabase.from('profiles')
          .select('user_id,display_name,username,avatar_url,province,municipality,is_verified,created_at')
          .neq('user_id',session.user.id).eq('visibility','public').eq('account_status','active')
          .or(`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},user_id.lt.${cursor.user_id})`)
          .order('created_at',{ascending:false}).order('user_id',{ascending:false}).limit(40);
        if (peopleNearbyOnly) {
          if (myProfile?.municipality) query = query.eq('municipality',myProfile.municipality);
          else if (myProfile?.province) query = query.eq('province',myProfile.province);
        }
        const cleanPeopleQuery = String(exploreQuery || '').trim().replace(/[%,()]/g, '');
        if (cleanPeopleQuery) query = query.or('display_name.ilike.%' + cleanPeopleQuery + '%,username.ilike.%' + cleanPeopleQuery + '%');
        const {data,error}=await query;
        if(error)throw error;
        const next=data||[];
        const tail=next[next.length-1];
        exploreCursorRef.current=tail?.created_at&&tail?.user_id?{created_at:tail.created_at,user_id:tail.user_id}:null;
        setExploreHasMore(next.length===40);
        const ids=next.map(x=>x.user_id);
        const [followers,following]=await Promise.all([
          ids.length?supabase.from('follows').select('follower_id,following_id').in('following_id',ids):Promise.resolve({data:[]}),
          supabase.from('follows').select('following_id').eq('follower_id',session.user.id)
        ]);
        if(followers.error)throw followers.error;
        if(following.error)throw following.error;
        const mine=new Set((following.data||[]).map(x=>x.following_id));
        const counts={};
        (followers.data||[]).forEach(edge=>{const item=counts[edge.following_id]||(counts[edge.following_id]={followers:0,mutual:0});item.followers++;if(mine.has(edge.follower_id))item.mutual++;});
        const mapped=next.map(x=>({...x,kind:'Pessoa',followers_count:counts[x.user_id]?.followers||0,mutual_count:counts[x.user_id]?.mutual||0,title:x.display_name||x.username||'Membro KONECTA',subtitle:[x.username?'@'+x.username:null,[x.municipality,x.province].filter(Boolean).join(', ')||null].filter(Boolean).join(' · ')||'Membro da comunidade'}));
        setExploreItems(current=>{const seen=new Set(current.map(x=>String(x.user_id||x.id)));return [...current,...mapped.filter(x=>!seen.has(String(x.user_id)))];});
        return;
      }
      if(!['Publicações','Tendências','Para ti'].includes(exploreCategory))return;
      const result=await supabase.from('posts').select('id,body,author_id,created_at,status,music_track_id').eq('status','published')
        .or(`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`)
        .order('created_at',{ascending:false}).order('id',{ascending:false}).limit(40);
      if(result.error)throw result.error;const rows=result.data||[];if(!rows.length){setExploreHasMore(false);return;}
      const tail=rows[rows.length-1];exploreCursorRef.current=tail?.created_at&&tail?.id?{created_at:tail.created_at,id:tail.id}:null;setExploreHasMore(rows.length===40);
      const ids=rows.map(x=>x.id);
      const [mr,vr,rr,cr]=await Promise.all([
        ids.length?supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',ids).order('position',{ascending:true}):Promise.resolve({data:[]}),
        ids.length?supabase.from('videos').select('post_id,video_url,thumbnail_url,status').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]}),
        ids.length?supabase.from('post_reactions').select('post_id').in('post_id',ids):Promise.resolve({data:[]}),
        ids.length?supabase.from('post_comments').select('post_id').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]})
      ]);
      const media={},videosMap={},likes={},comments={};(mr.data||[]).forEach(x=>{if(x.media_type==='image'&&!media[x.post_id])media[x.post_id]=x.media_url;});(vr.data||[]).forEach(x=>videosMap[x.post_id]=x);(rr.data||[]).forEach(x=>likes[x.post_id]=(likes[x.post_id]||0)+1);(cr.data||[]).forEach(x=>comments[x.post_id]=(comments[x.post_id]||0)+1);
      const authorIds=[...new Set(rows.map(x=>x.author_id).filter(Boolean))],authors={};if(authorIds.length){const p=await supabase.from('profiles').select('user_id,display_name,username,avatar_url,is_verified').in('user_id',authorIds);(p.data||[]).forEach(x=>authors[x.user_id]=x);}
      const mapped=rows.map(x=>{const v=videosMap[x.id]||null;return {...x,image_url:media[x.id]||null,video_url:v?.video_url||null,thumbnail_url:v?.thumbnail_url||media[x.id]||null,isVideo:!!v?.video_url,likes_count:likes[x.id]||0,comments_count:comments[x.id]||0,author:authors[x.author_id]||{},kind:'Publicação',title:x.body||'Publicação KONECTA',subtitle:authors[x.author_id]?.display_name||'Membro KONECTA'};});
      const clean=String(exploreQuery||'').trim().toLowerCase();
      const filtered=clean?mapped.filter(x=>String(x.title||x.body||'').toLowerCase().includes(clean)||String(x.subtitle||'').toLowerCase().includes(clean)):mapped;
      let followed=null;
      if(exploreCategory==='Para ti'){
        const followResult=await supabase.from('follows').select('following_id').eq('follower_id',session.user.id);
        if(followResult.error)throw followResult.error;
        followed=new Set((followResult.data||[]).map(x=>x.following_id));
      }
      setExploreItems(current=>{
        const seen=new Set(current.map(x=>String(x.id||x.user_id)));
        const merged=[...current,...filtered.filter(x=>!seen.has(String(x.id||x.user_id)))];
        if(exploreCategory==='Tendências') merged.sort((a,b)=>(Number(b.likes_count||0)*2+Number(b.comments_count||0))-(Number(a.likes_count||0)*2+Number(a.comments_count||0)));
        if(exploreCategory==='Para ti') merged.sort((a,b)=>{
          const score=x=>(followed?.has(x.author_id)?5:0)+Number(x.likes_count||0)*2+Number(x.comments_count||0);
          return score(b)-score(a);
        });
        return merged;
      });
    }catch(error){console.warn('[KONECTA Explorar] Próxima página:',error?.message||error);}
    finally{exploreLoadingMoreRef.current=false;setExploreLoadingMore(false);}
  };

  return { loadPeople, loadExploreCategory, loadMoreExplorePublications };
}
