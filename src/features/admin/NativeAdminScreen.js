import React from 'react';
import { Text } from '../../components/native/NativeTypography';

export default function NativeAdminScreen({
  state,
  styles,
  COLORS,
  Action,
  Image,
  NativeVideoPlayer,
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  TextInput,
  View,
  setTab,
  loadModerationInbox,
  loadAdminSubscriptionRequests,
  decideModeration,
  reviewAdminSubscription
}) {
  const {
    adminSection,
    setAdminSection,
    moderationReason,
    setModerationReason,
    moderationLoading,
    moderationItems,
    moderationBusy,
    adminSubscriptionsLoading,
    adminSubscriptionRequests,
    subscriptionDecisionBusy
  }=state;

  const refresh=()=>adminSection==='moderation'?loadModerationInbox():loadAdminSubscriptionRequests();

  return (
    <View style={styles.page}>
      <View style={[styles.feedHeader,{alignItems:'center'}]}>
        <Pressable onPress={()=>setTab('Início')} accessibilityRole="button" accessibilityLabel="Voltar ao início" hitSlop={10} style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginRight:8}}>
          <Text style={{fontSize:28,lineHeight:30,color:COLORS.primary,fontWeight:'500'}}>‹</Text>
        </Pressable>
        <Text style={[styles.sectionTitle,{flex:1}]}>Painel de Administração</Text>
        <Pressable onPress={refresh}><Text style={styles.refresh}>Atualizar</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:12}}>
        {[['moderation','Moderação'],['subscriptions','Pedidos de planos']].map(([id,label])=>
          <Pressable key={id} onPress={()=>setAdminSection(id)} style={[styles.chatFilter,adminSection===id&&styles.chatFilterActive]}>
            <Text style={[styles.chatFilterText,adminSection===id&&{color:COLORS.white}]}>{label}</Text>
          </Pressable>
        )}
      </ScrollView>
      {adminSection==='moderation'?<>
        <TextInput
          style={styles.input}
          value={moderationReason}
          onChangeText={setModerationReason}
          placeholder="Motivo da rejeição (mínimo 3 caracteres)"
          placeholderTextColor={COLORS.muted}
        />
        {moderationLoading?
          <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/>:
          <FlatList
            data={moderationItems}
            keyExtractor={item=>String(item.queue_id)}
            contentContainerStyle={{paddingBottom:24}}
            ListEmptyComponent={<Text style={styles.empty}>Não há conteúdos pendentes de moderação.</Text>}
            renderItem={({item})=>
              <View style={styles.adminCard}>
                <View style={styles.feedHeader}>
                  <Text style={styles.author}>{String(item.content_type||'conteúdo').toUpperCase()}</Text>
                  <Text style={styles.date}>Prioridade {item.priority||0}</Text>
                </View>
                <Text style={styles.bookTitle}>{item.author?.display_name||item.author?.username||'Membro KONECTA'}</Text>
                <Text style={styles.bookSynopsis}>{item.body||item.caption||item.content_excerpt||'Conteúdo multimédia'}</Text>
                {item.video_url?<NativeVideoPlayer uri={item.video_url}/>:null}
                {Array.isArray(item.media_urls)&&item.media_urls[0]&&!item.video_url?<Image source={{uri:item.media_urls[0]}} style={styles.feedImage} resizeMode="cover"/>:null}
                <Text style={styles.date}>{item.created_at?new Date(item.created_at).toLocaleString():''} · {item.status}</Text>
                <View style={styles.mediaActions}>
                  <Action title={moderationBusy?'A processar…':'Aprovar'} onPress={()=>decideModeration(item,'approve')} disabled={moderationBusy}/>
                  <Action title="Rejeitar" secondary onPress={()=>decideModeration(item,'reject')} disabled={moderationBusy}/>
                </View>
              </View>
            }
          />
        }
      </>:adminSubscriptionsLoading?
        <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/>:
        <FlatList
          data={adminSubscriptionRequests}
          keyExtractor={item=>String(item.id)}
          contentContainerStyle={{paddingBottom:24}}
          ListEmptyComponent={<Text style={styles.empty}>Não existem pedidos de planos.</Text>}
          renderItem={({item})=>
            <View style={styles.adminCard}>
              <Text style={styles.author}>{item.profiles?.display_name||item.profiles?.username||'Utilizador KONECTA'}</Text>
              <Text style={styles.bookTitle}>{item.subscription_plans?.name||'Plano KONECTA'}</Text>
              <Text style={styles.date}>{item.status} · {Number(item.subscription_plans?.price_amount||0).toLocaleString('pt-AO')} {item.subscription_plans?.currency||'Kz'}</Text>
              <Text style={styles.date}>{item.created_at?new Date(item.created_at).toLocaleString():''}</Text>
              {item.status!=='approved'&&item.status!=='rejected'?
                <View style={styles.mediaActions}>
                  <Action title={subscriptionDecisionBusy?'A processar…':'Aprovar e ativar'} onPress={()=>reviewAdminSubscription(item,'approved')} disabled={subscriptionDecisionBusy}/>
                  <Action title="Rejeitar" secondary onPress={()=>reviewAdminSubscription(item,'rejected')} disabled={subscriptionDecisionBusy}/>
                </View>:null}
            </View>
          }
        />
      }
    </View>
  );
}
