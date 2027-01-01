import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Text } from '../../components/native/NativeTypography';

export default function NativeEventsScreen({
  state,
  styles,
  COLORS,
  Action,
  Image,
  loadEvents,
  chooseEntityCover,
  createEvent,
  respondToEvent,
  setSelectedEntity,
  setTab
}) {
  const [eventTypeFilter, setEventTypeFilter] = useState('Todos');
  const {
    events,
    eventsLoading,
    eventSearch,
    setEventSearch,
    eventScope,
    setEventScope,
    showCreateEvent,
    setShowCreateEvent,
    eventTitle,
    setEventTitle,
    eventType,
    setEventType,
    eventDescription,
    setEventDescription,
    eventStartsAt,
    setEventStartsAt,
    eventVenue,
    setEventVenue,
    eventCoverUrl,
    eventBusy,
    organizationMediaBusy,
    session
  } = state;

  return (
    <View style={styles.page}>
      <View style={styles.feedHeader}>
        <Text style={styles.sectionTitle}>Eventos</Text>
        <Pressable onPress={loadEvents}><Text style={styles.refresh}>Atualizar</Text></Pressable>
      </View>
      <Text style={styles.date}>Agenda da comunidade KONECTA</Text>
      <TextInput
        style={styles.input}
        value={eventSearch}
        onChangeText={setEventSearch}
        placeholder="Pesquisar título, local ou tema"
        placeholderTextColor={COLORS.muted}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:8}}>
        {['Todos','Eventos','Workshops'].map(type=> <Pressable key={type} onPress={()=>setEventTypeFilter(type)} style={[styles.chatFilter,eventTypeFilter===type&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,eventTypeFilter===type&&{color:COLORS.white}]}>{type}</Text></Pressable>)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:8}}>
        {['Todos','Futuros','Os meus'].map(scope=>
          <Pressable key={scope} onPress={()=>setEventScope(scope)} style={[styles.chatFilter,eventScope===scope&&styles.chatFilterActive]}>
            <Text style={[styles.chatFilterText,eventScope===scope&&{color:COLORS.white}]}>{scope}</Text>
          </Pressable>
        )}
      </ScrollView>
      <Action title={showCreateEvent?'Fechar formulário':'Criar evento'} secondary onPress={()=>setShowCreateEvent(value=>!value)}/>
      {showCreateEvent?
        <View style={styles.createCommunityBox}>
          <Text style={styles.commentsTitle}>{eventType==='workshop'?'Novo workshop':'Novo evento'}</Text>
          <View style={{flexDirection:'row',gap:8,marginBottom:6}}>
            {['event','workshop'].map(type=><Pressable key={type} onPress={()=>setEventType(type)} style={[styles.chatFilter,eventType===type&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,eventType===type&&{color:COLORS.white}]}>{type==='workshop'?'Workshop':'Evento'}</Text></Pressable>)}
          </View>
          <TextInput style={styles.input} value={eventTitle} onChangeText={setEventTitle} placeholder="Título do evento" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={eventDescription} onChangeText={setEventDescription} placeholder="Descrição" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={eventStartsAt} onChangeText={setEventStartsAt} placeholder="Data/hora (AAAA-MM-DDTHH:mm)" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={eventVenue} onChangeText={setEventVenue} placeholder="Local do evento" placeholderTextColor={COLORS.muted}/>
          <Pressable style={[styles.chatFilter,{alignSelf:'flex-start',marginBottom:10}]} onPress={()=>chooseEntityCover('events')} disabled={organizationMediaBusy}>
            <Text style={styles.chatFilterText}>{eventCoverUrl?'Capa do evento selecionada':'＋ Escolher capa da galeria'}</Text>
          </Pressable>
          {eventCoverUrl?<Image source={{uri:eventCoverUrl}} style={{width:'100%',height:150,borderRadius:12,marginBottom:10}}/>:null}
          <Action title={eventBusy?'A criar…':eventType==='workshop'?'Publicar workshop':'Publicar evento'} onPress={createEvent} disabled={eventBusy||!eventTitle.trim()||!eventStartsAt.trim()}/>
        </View>:null}
      {eventsLoading?
        <ActivityIndicator color={COLORS.navy}/>:
        <ScrollView style={{flex:1}} contentContainerStyle={{paddingBottom:24}}>
          {events.filter(event=>{
            const q=eventSearch.trim().toLowerCase();
            const matches=!q||[event.title,event.venue,event.description,event.category].some(value=>String(value||'').toLowerCase().includes(q));
            const future=event.starts_at&&new Date(event.starts_at).getTime()>=Date.now()&&event.status!=='cancelled';
            const mine=event.organizer_id===session?.user?.id;
            const isWorkshop=event.event_type==='workshop';
            const typeMatches=eventTypeFilter==='Todos'||(eventTypeFilter==='Workshops'?isWorkshop:!isWorkshop);
            return matches&&typeMatches&&(eventScope==='Todos'||(eventScope==='Futuros'&&future)||(eventScope==='Os meus'&&mine));
          }).map(event=>
            <View key={event.id} style={{backgroundColor:COLORS.surface,borderRadius:16,padding:15,marginTop:12,borderWidth:1,borderColor:COLORS.line}}>
              {event.cover_photo_url||event.image_url?<Image source={{uri:event.cover_photo_url||event.image_url}} style={{width:'100%',height:145,borderRadius:12,marginBottom:10}}/>:null}
              <Text style={{fontSize:10,fontWeight:'900',letterSpacing:1,color:COLORS.primary,marginBottom:5}}>{event.event_type==='workshop'?'WORKSHOP':'EVENTO'}</Text>
              <Text style={styles.author}>{event.title}</Text>
              <Text style={styles.date}>{event.starts_at?new Date(event.starts_at).toLocaleString():'Data por definir'} · {event.venue||'Angola'}</Text>
              <Text style={styles.postBody}>{event.description||'Evento da comunidade KONECTA.'}</Text>
              <Text style={styles.date}>{event.participant_count||0}{event.capacity?' / '+event.capacity:''} participantes · {event.organizer?.display_name||'Organizador KONECTA'}</Text>
              <Action title={event.my_response==='going'?'Confirmado':'Participar'} secondary onPress={()=>respondToEvent(event,'going')} disabled={event.my_response==='going'||event.status==='cancelled'}/>
              <Pressable onPress={()=>{setSelectedEntity({kind:event.event_type==='workshop'?'workshop':'event',id:event.id,returnTab:'Eventos'});setTab('Detalhes');}} style={{paddingVertical:12,marginTop:3}} accessibilityRole="button"><Text style={{color:COLORS.primary,fontSize:13,fontWeight:'900'}}>Abrir página completa ›</Text></Pressable>
            </View>
          )}
          {!events.filter(event=>eventTypeFilter==='Todos'||(eventTypeFilter==='Workshops'?event.event_type==='workshop':event.event_type!=='workshop')).length?<Text style={styles.empty}>Ainda não existem {eventTypeFilter==='Workshops'?'workshops':'eventos'} para mostrar.</Text>:null}
        </ScrollView>
      }
    </View>
  );
}
