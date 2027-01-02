import React from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, RefreshCw, Paperclip, Send } from '../../app/nativeAppConstants';
import { Text } from '../../components/native/NativeTypography';
import { DonationTicker } from '../../components/native/NativeAppPrimitives';

const KONECTA_MARK_URI = 'https://res.cloudinary.com/r1m5euoh/image/upload/v1798910959/file_00000000aa5c91f482f475819cbd9f20.png';

export default function NativeAIScreen({
  state,
  styles,
  COLORS,
  setTab,
  loadAIConversations,
  openAIConversation,
  pickAIImage,
  sendAIMessage
}) {
  const {
    aiPaused,
    aiError,
    aiHistoryOpen,
    setAiHistoryOpen,
    setAiError,
    setAiConversationId,
    setAiMessages,
    aiHistoryLoading,
    aiConversations,
    aiMessages,
    aiListRef,
    aiBusy,
    aiDraft,
    setAiDraft,
    aiAttachment,
    setAiAttachment,
    aiTickerTranslate
  } = state;

  return (
    <KeyboardAvoidingView
      style={[styles.page,{paddingTop:12,flex:1}]}
      behavior={Platform.OS==='ios'?'padding':'height'}
      keyboardVerticalOffset={Platform.OS==='ios'?8:0}
    >
      <View style={styles.aiTopbar}>
        <Pressable onPress={()=>setTab('Mais')} style={styles.aiBack}>
          <ChevronLeft size={21} color={COLORS.text}/>
        </Pressable>
        <Image source={{uri:KONECTA_MARK_URI}} resizeMode="contain" style={{width:66,height:46,backgroundColor:COLORS.surface}} accessibilityLabel="Símbolo K oficial da KONECTA"/>
        <View style={{flex:1}}>
          <Text style={styles.aiTitle}>KONECTA AI</Text>
          <Text style={styles.aiSubtitle}>{aiPaused?'Temporariamente indisponível':'Assistente inteligente'}</Text>
        </View>
        <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
          <Pressable onPress={async()=>{setAiHistoryOpen(true);setAiError('');await loadAIConversations();}} accessibilityRole="button" accessibilityLabel="Abrir histórico de conversas">
            <Text style={styles.refresh}>Histórico</Text>
          </Pressable>
          <Pressable onPress={()=>{setAiHistoryOpen(false);setAiConversationId(null);setAiMessages([]);setAiError('');}}>
            <Text style={styles.refresh}>Nova</Text>
          </Pressable>
        </View>
      </View>

      {aiPaused?<Text style={styles.aiNotice}>A atividade da KONECTA AI está temporariamente pausada pelo administrador.</Text>:null}
      {aiError?<Text style={styles.aiError}>{aiError}</Text>:null}
      <Modal visible={aiHistoryOpen} animationType="slide" presentationStyle="fullScreen" onRequestClose={()=>setAiHistoryOpen(false)}>
        <SafeAreaView style={{flex:1,backgroundColor:COLORS.bg}}>
          <View style={{minHeight:62,flexDirection:'row',alignItems:'center',paddingHorizontal:16,backgroundColor:COLORS.surface,borderBottomWidth:1,borderBottomColor:COLORS.line}}>
            <Pressable onPress={()=>setAiHistoryOpen(false)} accessibilityRole="button" accessibilityLabel="Fechar histórico" style={{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}>
              <ChevronLeft size={22} color={COLORS.primary}/>
            </Pressable>
            <View style={{flex:1,marginLeft:10}}>
              <Text style={{fontSize:18,fontWeight:'900',color:COLORS.navy}}>Histórico da KONECTA AI</Text>
              <Text style={{fontSize:11,color:COLORS.muted,marginTop:2}}>As tuas conversas guardadas</Text>
            </View>
            <Pressable onPress={async()=>{setAiError('');await loadAIConversations();}} accessibilityRole="button" accessibilityLabel="Atualizar histórico" style={{padding:10}}>
              <RefreshCw size={19} color={COLORS.primary}/>
            </Pressable>
          </View>
          {aiHistoryLoading?
            <View style={{flex:1,alignItems:'center',justifyContent:'center'}}>
              <ActivityIndicator size="large" color={COLORS.primary}/>
              <Text style={{color:COLORS.muted,marginTop:10}}>A carregar conversas…</Text>
            </View>:
            <FlatList
              data={aiConversations}
              keyExtractor={item=>String(item.id)}
              contentContainerStyle={{padding:14,paddingBottom:30,flexGrow:aiConversations.length===0?1:0}}
              ListEmptyComponent={
                <View style={{flex:1,alignItems:'center',justifyContent:'center',paddingTop:70}}>
                  <Image source={{uri:KONECTA_MARK_URI}} resizeMode="contain" style={{width:86,height:58,marginBottom:14}} accessibilityLabel="Símbolo K oficial da KONECTA"/>
                  <Text style={{fontSize:15,fontWeight:'800',color:COLORS.navy}}>Ainda sem conversas guardadas</Text>
                  <Text style={{fontSize:12,color:COLORS.muted,textAlign:'center',marginTop:6}}>As conversas iniciadas nesta conta aparecerão aqui.</Text>
                </View>
              }
              renderItem={({item})=>
                <Pressable onPress={()=>openAIConversation(item.id)} style={{backgroundColor:COLORS.surface,borderRadius:16,padding:15,marginBottom:10,borderWidth:1,borderColor:COLORS.line,flexDirection:'row',alignItems:'center',gap:12}}>
                  <Image source={{uri:KONECTA_MARK_URI}} resizeMode="contain" style={{width:56,height:38}} accessibilityLabel="Símbolo K oficial da KONECTA"/>
                  <View style={{flex:1}}>
                    <Text style={{fontSize:14,fontWeight:'800',color:COLORS.navy}} numberOfLines={2}>{item.title||'Conversa anterior'}</Text>
                    <Text style={{fontSize:11,color:COLORS.muted,marginTop:4}}>{item.last_message_at?new Date(item.last_message_at).toLocaleString('pt-PT'):'Conversa guardada'}</Text>
                  </View>
                  <ChevronLeft size={18} color={COLORS.primary} style={{transform:[{rotate:'180deg'}]}}/>
                </Pressable>
              }
            />
          }
          {aiError?<Text style={{color:COLORS.danger,padding:14}}>{aiError}</Text>:null}
        </SafeAreaView>
      </Modal>
      {aiHistoryOpen?null:aiMessages.length===0?
        <ScrollView style={{flex:1}} contentContainerStyle={{alignItems:'center',paddingVertical:24}}>
          <Image source={{uri:KONECTA_MARK_URI}} resizeMode="contain" style={{width:112,height:76,marginBottom:10}} accessibilityLabel="Símbolo K oficial da KONECTA"/>
          <Text style={styles.aiWelcomeTitle}>Olá! Sou a KONECTA AI.</Text>
          <Text style={styles.aiWelcomeText}>Como posso ajudar-te hoje?</Text>
          <Pressable style={styles.aiLearnButton} onPress={()=>setAiDraft('Quero saber mais sobre a KONECTA.')}>
            <Text style={styles.aiLearnText}>Quero saber mais sobre a KONECTA</Text>
          </Pressable>
          {aiConversations.map(conversation=>
            <Pressable key={conversation.id} style={styles.personRow} onPress={()=>openAIConversation(conversation.id)}>
              <Text style={styles.author} numberOfLines={1}>{conversation.title||'Conversa anterior'}</Text>
              <Text style={styles.refresh}>Abrir ›</Text>
            </Pressable>
          )}
        </ScrollView>:
        <FlatList
          ref={aiListRef}
          style={{flex:1}}
          data={aiMessages}
          keyExtractor={message=>String(message.id)}
          contentContainerStyle={{paddingVertical:10}}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={()=>aiListRef.current?.scrollToEnd({animated:true})}
          renderItem={({item})=>
            <View style={[styles.aiBubble,item.role==='user'?styles.myBubble:styles.theirBubble]}>
              <Text style={[styles.bubbleText,item.role==='user'&&{color:COLORS.white}]}>
                {item.content||(aiBusy?'A pensar…':'')}
                {item.role==='assistant'&&aiBusy&&item.id===aiMessages[aiMessages.length-1]?.id?' ▍':''}
              </Text>
            </View>
          }
        />
      }
      {aiAttachment?
        <View style={styles.aiAttachmentBar}>
          <Text style={styles.date} numberOfLines={1}>Imagem: {aiAttachment.name}</Text>
          <Pressable onPress={()=>setAiAttachment(null)}><Text style={styles.refresh}>Remover</Text></Pressable>
        </View>:null}
      {aiMessages.length>0?
        <View style={{height:25,overflow:'hidden',justifyContent:'center',backgroundColor:COLORS.primarySoft,borderRadius:8,marginBottom:7}}>
          <Animated.View style={{transform:[{translateX:aiTickerTranslate}],alignSelf:'flex-start'}}>
            <Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:COLORS.primary}}>KONECTA AI  ·  Quota mensal: 2.000 Kz  ·  Assistente único  ·  Histórico guardado</Text>
          </Animated.View>
        </View>:null}
      <View style={styles.messageComposer}>
        <Pressable style={styles.attachButton} onPress={pickAIImage} disabled={aiBusy||aiPaused}>
          <Paperclip size={19} color={COLORS.navy}/>
        </Pressable>
        <TextInput style={[styles.input,styles.messageInput]} value={aiDraft} onChangeText={setAiDraft} placeholder="Escrever mensagem..." placeholderTextColor={COLORS.muted} multiline/>
        <Pressable style={styles.sendButton} disabled={aiBusy||aiPaused||(!aiDraft.trim()&&!aiAttachment)} onPress={sendAIMessage}>
          {aiBusy?<ActivityIndicator color={COLORS.white} size="small"/>:<Send size={18} color={COLORS.white}/>}
        </Pressable>
      </View>
      <View style={styles.aiPaymentFooter}>
        <Text style={styles.aiPaymentTitle}>KONECTA AI · Taxa inicial 500 Kz · Mensalidade 2.000 Kz</Text>
        <Text style={styles.aiPaymentText}>Pagamento por Express ou Unitel Money: +244 976 848 444</Text>
      </View>
      <DonationTicker/>
    </KeyboardAvoidingView>
  );
}
