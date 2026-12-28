
export function createSharingController({ supabase, Alert, loadMessages, loadConversations, state }) {
  const { session, shareItem, setShareItem, shareSending, setShareSending, conversations, activeConversation, messages, projects, organizations } = state;
const sendInternalShare = async (conversation) => {
    if (!shareItem || !session?.user?.id || shareSending) return;
    setShareSending(true);
    const routes={post:'/p/',video:'/v/',story:'/s/',profile:'/u/',community:'/c/',organization:'/organizations/',project:'/projects/'};
    const type=shareItem.type||'post';const identifier=shareItem.slug||shareItem.username||shareItem.id;
    const url='https://konectaangola.online'+(routes[type]||'/p/')+encodeURIComponent(String(identifier||''));
    const body='Partilhado na KONECTA: '+(shareItem.title||'Conteúdo')+'\n'+url;
    try {
      const {error}=await supabase.from('messages').insert({conversation_id:conversation.id,sender_id:session.user.id,body,attachment_url:null,message_type:'shared_content',expires_at:null,media_metadata:{shared_content:{type,id:shareItem.id||null,url,title:shareItem.title||null}}});
      if(error)throw error;
      if (type === 'video' && shareItem.id) {
        const { error: shareLogError } = await supabase.from('content_shares').insert({
          sharer_id: session.user.id,
          target_type: 'video',
          target_id: shareItem.id,
          destination_type: 'chat',
          destination_id: conversation.id
        });
        if (shareLogError) console.warn('[KONECTA Video] share metric:', shareLogError.message);
      }
      await supabase.from('conversations').update({updated_at:new Date().toISOString()}).eq('id',conversation.id);
      setShareItem(null);Alert.alert('Partilha enviada','O conteúdo foi enviado na conversa selecionada.');
      if(activeConversation?.id===conversation.id)await loadMessages(conversation);loadConversations();
    }catch(error){Alert.alert('Partilhar',error?.message||'Não foi possível enviar este conteúdo.');}
    finally{setShareSending(false);}
  };


  const openInternalShare = (payload) => { setShareItem(payload); if (!conversations.length) loadConversations(); };


  return { openInternalShare, sendInternalShare };
}
