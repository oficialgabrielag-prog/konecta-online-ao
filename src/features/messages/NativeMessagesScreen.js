import React, { useRef, useState } from 'react';

export default function NativeMessagesScreen(props) {
  const {
    ActivityIndicator,
    Alert,
    COLORS,
    ChevronLeft,
    DeviceEventEmitter,
    FlatList,
    Image,
    ImageIcon,
    KeyboardAvoidingView,
    Mic,
    Modal,
    MoreHorizontal,
    NativeMessageMediaPreview,
    NativeVideoPlayer,
    Phone,
    Platform,
    Play,
    Pressable,
    RefreshCw,
    Search,
    Send,
    Sparkles,
    Text,
    TextInput,
    Timer,
    Trash2,
    UserRound,
    VerifiedBadge,
    Video,
    View,
    X,
    activeConversation,
    chooseMessageMedia,
    conversationMenuOpen,
    conversationSearch,
    conversations,
    handleMessageDraftChange,
    loadCallHistory,
    loadConversations,
    loadMessages,
    messageAudioPlayingId,
    messageAudioStatus,
    messageDraft,
    messageImageViewer,
    messageMedia,
    messageRecorderState,
    messageSending,
    messages,
    messagesLoading,
    messagesReturnTab = 'Início',
    openPublicProfile,
    peerTyping,
    playMessageAudio,
    sendNativeMessage,
    session,
    setActiveConversation,
    setConversationMenuOpen,
    setConversationSearch,
    setMessageImageViewer,
    setMessageMedia,
    setMessages,
    setTab,
    styles,
    supabase,
    tab,
    toggleMessageRecording
  } = props;
  const [inboxHeaderVisible, setInboxHeaderVisible] = useState(true);
  const [chatHeaderVisible, setChatHeaderVisible] = useState(true);
  const [inboxFilter, setInboxFilter] = useState('all');
  const inboxLastY = useRef(0);
  const chatLastY = useRef(0);
  const handleDynamicScroll = (event, mode) => {
    const y = Math.max(0, event.nativeEvent.contentOffset.y || 0);
    const previous = mode === 'chat' ? chatLastY.current : inboxLastY.current;
    const update = mode === 'chat' ? setChatHeaderVisible : setInboxHeaderVisible;
    if (y < 10 || y < previous - 7) update(true);
    else if (y > previous + 7) update(false);
    if (mode === 'chat') chatLastY.current = y; else inboxLastY.current = y;
  };
  return (
    <>
      {tab === 'Mensagens' && <KeyboardAvoidingView style={[styles.page,{flex:1}]} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={Platform.OS==='ios'?8:0}>
              {activeConversation ? <>
                {chatHeaderVisible ? <View style={{flexDirection:'row',alignItems:'center',gap:9,paddingBottom:10,borderBottomWidth:1,borderBottomColor:COLORS.border,backgroundColor:COLORS.surface}}>
                  <Pressable onPress={() => { setActiveConversation(null); setConversationMenuOpen(false); }} style={styles.chatCircle}><ChevronLeft size={22} color={COLORS.text}/></Pressable>
                  <View style={styles.chatAvatar}>{activeConversation.person?.avatar_url ? <Image source={{uri:activeConversation.person.avatar_url}} style={styles.chatAvatarImage}/> : <Text style={styles.chatAvatarInitial}>{(activeConversation.person?.display_name || activeConversation.person?.username || 'K').slice(0,1).toUpperCase()}</Text>}</View>
                  <View style={{flex:1}}><View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={styles.chatName}>{activeConversation.person?.display_name || activeConversation.person?.username || 'Membro KONECTA'}</Text>{activeConversation.person?.is_verified===true?<VerifiedBadge size={15}/>:null}</View><Text style={styles.chatHandle}>@{activeConversation.person?.username || 'konecta'}</Text></View>
                  <Pressable style={styles.chatCircle} onPress={() => DeviceEventEmitter.emit('konecta:start-voice-call', { targetUserId: activeConversation.otherId || activeConversation.person?.user_id, targetUser: activeConversation.person, conversationId: activeConversation.id })}><Phone size={19} color={COLORS.text}/></Pressable>
                  <Pressable style={styles.chatCircle} onPress={() => DeviceEventEmitter.emit('konecta:start-video-call', { targetUserId: activeConversation.otherId || activeConversation.person?.user_id, targetUser: activeConversation.person, conversationId: activeConversation.id })}><Video size={19} color={COLORS.text}/></Pressable>
                  <Pressable style={styles.chatCircle} onPress={() => setConversationMenuOpen(value => !value)}><MoreHorizontal size={21} color={COLORS.text}/></Pressable>
                </View> : null}
                {conversationMenuOpen ? <View style={styles.chatMenu}>
                  <Pressable style={[styles.chatMenuItem,{flexDirection:'row',alignItems:'center',gap:9}]} onPress={() => { setConversationMenuOpen(false); setTab('Histórico de chamadas'); loadCallHistory(); }}><Timer size={17} color={COLORS.muted}/><Text style={styles.chatMenuText}>Histórico de chamadas</Text></Pressable>
                  <Pressable style={styles.chatMenuItem} onPress={() => { setConversationMenuOpen(false); const target=activeConversation.otherId||activeConversation.person?.user_id; if(target)openPublicProfile(target); }}><View style={{flexDirection:'row',alignItems:'center',gap:9}}><UserRound size={17} color={COLORS.muted}/><Text style={styles.chatMenuText}>Ver perfil</Text></View></Pressable>
                  <Pressable style={styles.chatMenuItem} onPress={() => { setConversationMenuOpen(false); Alert.alert('Limpar conversa', 'Queres apagar permanentemente todas as mensagens desta conversa?', [{text:'Cancelar',style:'cancel'},{text:'Apagar',style:'destructive',onPress:async()=>{const {error}=await supabase.from('messages').delete().eq('conversation_id',activeConversation.id);if(error)Alert.alert('Mensagens',error.message);else{setMessages([]);await loadConversations();}}}]); }}><View style={{flexDirection:'row',alignItems:'center',gap:9}}><Trash2 size={17} color={COLORS.danger}/><Text style={[styles.chatMenuText,{color:COLORS.danger}]}>Limpar conversa</Text></View></Pressable>
                </View> : null}
                {messagesLoading ? <ActivityIndicator color={COLORS.text}/> : <FlatList style={{flex:1}} onScroll={event=>handleDynamicScroll(event,'chat')} scrollEventThrottle={16} data={messages} keyExtractor={m => String(m.id)} contentContainerStyle={{paddingVertical:12,flexGrow:1}} ListHeaderComponent={<View style={styles.chatToday}><Text style={styles.chatTodayText}>Hoje</Text></View>} ListEmptyComponent={<Text style={styles.empty}>Ainda não há mensagens. Envia a primeira.</Text>} renderItem={({item}) => <View style={[styles.bubble, item.sender_id === session.user.id ? styles.myBubble : styles.theirBubble]}>{item.media_metadata?.shared_content ? <Pressable onPress={()=>DeviceEventEmitter.emit('konecta:open-internal-link',item.media_metadata.shared_content.url)} style={{marginBottom:7,padding:11,borderRadius:12,backgroundColor:item.sender_id===session.user.id?'rgba(255,255,255,0.16)':'#EAF3FF',minWidth:185}}><Text style={{fontSize:9,fontWeight:'900',color:item.sender_id===session.user.id?'#FFFFFF':COLORS.primary,letterSpacing:.6}}>CONTEÚDO PARTILHADO</Text><Text numberOfLines={2} style={{fontSize:13,fontWeight:'900',color:item.sender_id===session.user.id?'#FFFFFF':COLORS.text,marginTop:4}}>{item.media_metadata.shared_content.title||'Abrir conteúdo KONECTA'}</Text><Text style={{fontSize:10,fontWeight:'800',color:item.sender_id===session.user.id?'#DCEBFF':COLORS.primary,marginTop:7}}>Ver conteúdo  ›</Text></Pressable> : (item.media_metadata?.is_sticker ? null : <Text style={[styles.bubbleText,item.sender_id === session.user.id && {color:COLORS.white}]}>{item.body || (item.attachment_url ? 'Anexo' : '')}</Text>)}{item.attachment_url && ['image','sticker'].includes(item.message_type) ? <Pressable onPress={() => setMessageImageViewer(item.attachment_url)} accessibilityRole="button" accessibilityLabel="Abrir imagem em ecrã inteiro"><Image source={{uri:item.attachment_url}} style={styles.messageImage} resizeMode="cover"/></Pressable> : null}{item.attachment_url && item.message_type === 'video' ? <NativeVideoPlayer uri={item.attachment_url}/> : null}{item.attachment_url && item.message_type === 'audio' ? <Pressable onPress={() => playMessageAudio(item)} style={{flexDirection:'row',alignItems:'center',gap:9,marginTop:8,paddingVertical:10,paddingHorizontal:12,borderRadius:18,backgroundColor:item.sender_id===session.user.id?'rgba(255,255,255,0.16)':COLORS.primarySoft}}><Play size={17} color={item.sender_id===session.user.id?COLORS.white:COLORS.primary}/><Text style={{fontSize:13,fontWeight:'700',color:item.sender_id===session.user.id?COLORS.white:COLORS.text}}>{messageAudioPlayingId===item.id&&messageAudioStatus.playing?'A reproduzir áudio':'Ouvir mensagem de voz'}</Text></Pressable> : null}<Text style={[styles.bubbleTime,item.sender_id === session.user.id && {color:COLORS.primarySoft}]}>{item.created_at ? new Date(item.created_at).toLocaleTimeString() : ''}</Text></View>}/>}
                {peerTyping ? <Text style={{fontSize:11,color:COLORS.muted,fontStyle:'italic',paddingHorizontal:12,paddingBottom:4}}>{activeConversation.person?.display_name || activeConversation.person?.username || 'A pessoa'} está a escrever…</Text> : null}
                <View style={{paddingVertical:8}}>
                  {messageRecorderState.isRecording ? <Text style={[styles.removeMedia,{color:COLORS.danger,marginBottom:5}]}>● A gravar mensagem de voz… toca no microfone para terminar</Text> : null}
                  {messageMedia ? <View style={{marginBottom:10,padding:10,borderRadius:16,backgroundColor:COLORS.surface,borderWidth:1,borderColor:COLORS.border}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:8}}><Text style={{fontSize:12,fontWeight:'800',color:COLORS.text}}>Pré-visualização do anexo</Text><Pressable onPress={() => setMessageMedia(null)}><Text style={styles.removeMedia}>Remover ×</Text></Pressable></View><NativeMessageMediaPreview media={messageMedia}/><Text numberOfLines={1} style={[styles.date,{marginTop:7}]}>{messageMedia.fileName||'Ficheiro seleccionado'}</Text></View> : null}
                  <View style={styles.chatComposer}>
                    <View style={styles.chatInputBox}>
                      <Pressable onPress={() => chooseMessageMedia('image')} style={styles.chatTool}><ImageIcon size={20} color={COLORS.text}/></Pressable>
                      <Pressable onPress={() => setTab('Stickers')} style={styles.chatTool} accessibilityRole="button" accessibilityLabel="Abrir stickers"><Text style={{fontSize:19}}>😊</Text></Pressable>
                      <TextInput style={styles.chatTextInput} value={messageDraft} onChangeText={handleMessageDraftChange} placeholder="Escreve uma mensagem..." placeholderTextColor={COLORS.muted}/>
                      <Pressable onPress={toggleMessageRecording} style={styles.chatTool} accessibilityRole="button" accessibilityLabel={messageRecorderState.isRecording?'Parar gravação':'Gravar mensagem de voz'}><Mic size={19} color={messageRecorderState.isRecording?COLORS.danger:COLORS.text}/></Pressable>
                    </View>
                    <Pressable style={[styles.chatSendButton,messageSending&&{opacity:.55}]} disabled={messageSending || (!messageDraft.trim() && !messageMedia)} onPress={sendNativeMessage} accessibilityRole="button" accessibilityLabel="Enviar mensagem" accessibilityHint="Envia a mensagem para esta conversa"><Send size={20} color={COLORS.white}/></Pressable>
                  </View>
                </View>
              </> : <>
                {inboxHeaderVisible ? <>\n                <View style={{height:9,backgroundColor:COLORS.primary,opacity:0.08,borderBottomLeftRadius:24,borderBottomRightRadius:24,marginBottom:2}}/>
                <View style={{flexDirection:'row',alignItems:'center',paddingHorizontal:18,paddingTop:13,paddingBottom:15,gap:10}}>
                  <Text style={{flex:1,fontSize:29,fontWeight:'900',letterSpacing:-1.1,color:COLORS.text}}>Mensagens</Text>
                  <Pressable onPress={() => setTab('KONECTA AI')} accessibilityRole="button" accessibilityLabel="Abrir KONECTA AI" style={{minHeight:44,flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:14,borderRadius:24,backgroundColor:COLORS.primarySoft,borderWidth:1,borderColor:COLORS.border}}>
                    <Image source={{uri:'https://res.cloudinary.com/r1m5euoh/image/upload/v1798910959/file_00000000aa5c91f482f475819cbd9f20.png'}} resizeMode="contain" style={{width:28,height:28,backgroundColor:'#FFFFFF',borderRadius:14}} accessibilityLabel="Símbolo oficial da KONECTA AI"/>
                    <Text style={{fontSize:13,fontWeight:'900',color:COLORS.primary}}>KONECTA AI</Text>
                  </Pressable>
                </View>
                <View style={{marginHorizontal:16,marginBottom:12,flexDirection:'row',alignItems:'center',gap:9,backgroundColor:COLORS.surfaceSoft,borderRadius:22,borderWidth:1,borderColor:COLORS.border,paddingHorizontal:15,paddingVertical:2,minHeight:50}}>
                  <Search size={20} color={COLORS.primary}/><TextInput style={{flex:1,paddingVertical:11,color:COLORS.text,fontSize:15}} value={conversationSearch} onChangeText={setConversationSearch} placeholder="Pesquisar conversas..." placeholderTextColor={COLORS.muted}/>
                </View>
                <View style={{flexDirection:'row',gap:10,paddingHorizontal:16,paddingBottom:12}}>
                  <Pressable onPress={()=>setInboxFilter('all')} accessibilityRole="button" accessibilityState={{selected:inboxFilter==='all'}} style={{flex:1,minHeight:44,alignItems:'center',justifyContent:'center',borderRadius:24,backgroundColor:inboxFilter==='all'?COLORS.primary:COLORS.surfaceSoft,borderWidth:1,borderColor:inboxFilter==='all'?COLORS.primary:COLORS.border}}>
                    <Text style={{fontSize:15,fontWeight:'900',color:inboxFilter==='all'?COLORS.white:COLORS.text}}>Todas</Text>
                  </Pressable>
                  <Pressable onPress={()=>setInboxFilter('unread')} accessibilityRole="button" accessibilityState={{selected:inboxFilter==='unread'}} style={{flex:1,minHeight:44,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,borderRadius:24,backgroundColor:inboxFilter==='unread'?COLORS.primary:COLORS.surfaceSoft,borderWidth:1,borderColor:inboxFilter==='unread'?COLORS.primary:COLORS.border}}>
                    <Text style={{fontSize:15,fontWeight:'900',color:inboxFilter==='unread'?COLORS.white:COLORS.text}}>Não lidas</Text>
                    {Number(props.unreadMessagesCount||0)>0?<View style={{minWidth:23,height:23,paddingHorizontal:6,borderRadius:12,backgroundColor:inboxFilter==='unread'?COLORS.white:COLORS.primary,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:12,fontWeight:'900',color:inboxFilter==='unread'?COLORS.primary:COLORS.white}}>{props.unreadMessagesCount}</Text></View>:null}
                  </Pressable>
                </View>
                </> : null}\n                                <FlatList onScroll={event=>handleDynamicScroll(event,'inbox')} scrollEventThrottle={16} data={conversations.filter(c => (inboxFilter !== 'unread' || Number(c.unread_count||0)>0) && ((c.person?.display_name || '')+' '+(c.person?.username || '')+' '+(c.lastText || '')).toLowerCase().includes(conversationSearch.trim().toLowerCase()))} keyExtractor={c => c.id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Ainda não tens conversas correspondentes. Inicia uma conversa em Explorar.</Text>} renderItem={({item}) => <Pressable onPress={() => loadMessages(item)} style={{minHeight:84,flexDirection:'row',alignItems:'center',gap:13,paddingHorizontal:17,paddingVertical:12,borderBottomWidth:1,borderBottomColor:COLORS.surfaceSoft}}>
                  <View style={{width:58,height:58,borderRadius:29,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',overflow:'hidden'}}>{item.person?.avatar_url ? <Image source={{uri:item.person.avatar_url}} style={{width:58,height:58,borderRadius:29}}/> : <Text style={{fontSize:21,fontWeight:'600',color:COLORS.primary}}>{(item.person?.display_name || item.person?.username || 'K').slice(0,1).toUpperCase()}</Text>}</View>
                  <View style={{flex:1,minWidth:0}}>
                    <View style={{flexDirection:'row',alignItems:'center',gap:5}}><Pressable onPress={()=>openPublicProfile(item.person?.user_id||item.person?.id)} style={{flex:1}}><Text numberOfLines={1} style={{fontSize:16,fontWeight:'900',color:COLORS.text}}>{item.person?.display_name || item.person?.username || 'Membro KONECTA'}</Text></Pressable>{item.person?.is_verified===true?<VerifiedBadge size={14}/>:null}<Text style={{fontSize:12,color:COLORS.muted}}>{item.lastAt ? new Date(item.lastAt).toLocaleDateString() : ''}</Text></View>
                    <Text numberOfLines={1} style={{fontSize:14,color:COLORS.muted,marginTop:3}}>{item.lastText}</Text>
                  </View>
                </Pressable>}/>
              </>}
            </KeyboardAvoidingView>}
            <Modal visible={!!messageImageViewer} animationType="fade" presentationStyle="fullScreen" statusBarTranslucent onRequestClose={() => setMessageImageViewer(null)}>
              <View style={{flex:1,backgroundColor:'#05070B',justifyContent:'center',alignItems:'center'}}>
                {messageImageViewer ? <Image source={{uri:messageImageViewer}} style={{width:'100%',height:'100%'}} resizeMode="contain"/> : null}
                <Pressable onPress={() => setMessageImageViewer(null)} accessibilityRole="button" accessibilityLabel="Fechar imagem" style={{position:'absolute',top:Platform.OS==='android'?34:54,right:18,width:42,height:42,borderRadius:21,backgroundColor:'rgba(12,20,34,0.76)',alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'rgba(255,255,255,0.24)'}}>
                  <X size={22} color="#FFFFFF"/>
                </Pressable>
              </View>
            </Modal>
    </>
  );
}
