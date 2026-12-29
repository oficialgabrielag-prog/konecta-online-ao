
export function createFeedInteractionsController({ supabase, Alert, state, interactionStateRef }) {
  const { session, postReactions, setPostReactions, tab, setTab, posts, profiles, setExpandedPostId, setPostCommentsReturnTab, setExpandedPostSnapshot, setPostComments, setCommentReplyTo, setExpandedCommentThreads, setCommentDraft, setSelectedCommentSticker, setCommentStickerPickerOpen, setCommentStickers, setCommentStickersLoading, expandedPostId, commentReplyTo, commentDraft, selectedCommentSticker, myProfile } = state;
  const interactionState = interactionStateRef?.current || { pendingPostLikes: new Set(), commentLoadSequence: 0 };
  const { pendingPostLikes } = interactionState;

  const togglePostLike = async (postId) => {
    const userId = session?.user?.id;
    if (!userId) return Alert.alert('Gosto', 'Inicia sessão para gostar desta publicação.');
    if (!postId || pendingPostLikes.has(postId)) return;

    const current = postReactions[postId] || { count: 0, liked: false };
    const next = {
      count: Math.max(0, Number(current.count || 0) + (current.liked ? -1 : 1)),
      liked: !current.liked
    };
    const table = supabase.from('post_reactions');
    pendingPostLikes.add(postId);
    setPostReactions(map => ({ ...map, [postId]: next }));

    try {
      const result = current.liked
        ? await table.delete().match({ post_id: postId, user_id: userId })
        : await table.insert({ post_id: postId, user_id: userId, reaction: 'like' });
      if (result.error) {
        setPostReactions(map => ({ ...map, [postId]: current }));
        Alert.alert('Gosto', result.error.message);
      }
    } catch (error) {
      setPostReactions(map => ({ ...map, [postId]: current }));
      Alert.alert('Gosto', error?.message || 'Não foi possível atualizar o gosto.');
    } finally {
      pendingPostLikes.delete(postId);
    }
  };


  const loadPostComments = async (postId, options = {}) => {
    const requestId = ++interactionState.commentLoadSequence;
    setPostCommentsReturnTab(tab === 'Comentários' || tab === 'Respostas' ? 'Início' : tab);
    setExpandedPostId(postId);
    if (options.post) setExpandedPostSnapshot(options.post);
    else setExpandedPostSnapshot(posts.find(item => item.id === postId) || null);
    setPostComments([]);setCommentReplyTo(null);setExpandedCommentThreads({});setSelectedCommentSticker(null);
    if (!options.keepTab) setTab('Comentários');
    setCommentDraft('');
    try {
      const {data,error}=await supabase.from('post_comments').select('id,post_id,author_id,parent_comment_id,body,created_at,status').eq('post_id',postId).eq('status','published').order('created_at',{ascending:true}).limit(100);
      if (requestId !== interactionState.commentLoadSequence) return;
      if(error) throw error;

      const rows=data||[];
      const authorIds=[...new Set(rows.map(row=>row.author_id).filter(Boolean))];
      const fetched=authorIds.length
        ?await supabase.from('profiles').select('user_id,display_name,username,avatar_url,is_verified').in('user_id',authorIds)
        :{data:[],error:null};
      if (requestId !== interactionState.commentLoadSequence) return;
      if (fetched.error) console.warn('[KONECTA comment profiles]', fetched.error.message);

      const map={};(fetched.data||[]).forEach(profile=>{map[profile.user_id]=profile;});
      const stickerResult=rows.length
        ?await supabase.from('comment_sticker_attachments').select('comment_id,stickers(id,name,image_url)').eq('comment_type','post').in('comment_id',rows.map(row=>row.id))
        :{data:[],error:null};
      if (requestId !== interactionState.commentLoadSequence) return;
      if(stickerResult.error)console.warn('[KONECTA comment stickers]',stickerResult.error.message);
      const stickerMap={};(stickerResult.data||[]).forEach(row=>{stickerMap[row.comment_id]=row.stickers;});
      setPostComments(rows.map(row=>({...row,profiles:map[row.author_id]||{},sticker:stickerMap[row.id]||null})));
    } catch (error) {
      if (requestId === interactionState.commentLoadSequence) Alert.alert('Comentários', error?.message || 'Não foi possível carregar os comentários.');
    }
  };


  const openCommentStickerPicker=async()=>{
    setCommentStickerPickerOpen(true);setCommentStickersLoading(true);
    const {data,error}=await supabase.from('sticker_packs').select('id,name,stickers(id,name,image_url,format,sort_order)').eq('is_published',true).order('sort_order',{ascending:true});
    if(error){Alert.alert('Stickers',error.message);setCommentStickers([]);}else setCommentStickers((data||[]).flatMap(pack=>(pack.stickers||[]).map(sticker=>({...sticker,pack_name:pack.name}))));
    setCommentStickersLoading(false);
  };


  const publishComment = async () => {
    const body = commentDraft.trim();
    if ((!body&&!selectedCommentSticker) || !expandedPostId) return;
    if (!session?.user?.id) {
      Alert.alert('Comentário', 'Inicia sessão para comentar.');
      return;
    }
    const parentCommentId = commentReplyTo?.id || null;
    const { data, error } = await supabase.from('post_comments').insert({
      post_id: expandedPostId, author_id: session.user.id, parent_comment_id: commentReplyTo?.id || null, body: body || (selectedCommentSticker ? '\u200B' : ''), status: 'published'
    }).select('id, post_id, author_id, parent_comment_id, body, created_at').single();
    if (error) return Alert.alert('Comentário', error.message);
    let sticker=selectedCommentSticker;
    if(selectedCommentSticker){const {error:stickerError}=await supabase.from('comment_sticker_attachments').insert({comment_type:'post',comment_id:data.id,sticker_id:selectedCommentSticker.id,author_id:session.user.id});if(stickerError){console.warn('[KONECTA comment sticker]',stickerError.message);Alert.alert('Sticker','O comentário foi enviado, mas o sticker não pôde ser anexado.');sticker=null;}}
    setPostComments(current => [...current, {...data,profiles:myProfile||{display_name:'Tu'},sticker}]);
    setCommentDraft('');setCommentReplyTo(null);setSelectedCommentSticker(null);
  };


  return { togglePostLike, loadPostComments, openCommentStickerPicker, publishComment };
}
