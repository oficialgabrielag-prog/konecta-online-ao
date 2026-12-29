export function createEventsController({ supabase, Alert, state }) {
  const { session, eventsLoading, setEventsLoading, setEvents, eventTitle, eventType, eventStartsAt, eventDescription, eventCoverUrl, eventVenue, setEventBusy, setEventTitle, setEventType, setEventDescription, setEventVenue, setShowCreateEvent, setEventCoverUrl } = state;
  const loadEvents = async () => {
    setEventsLoading(true);
    try {
      const { data, error } = await supabase.from('events')
        .select('*, event_attendees(event_id,user_id,response)')
        .order('starts_at', { ascending: true }).limit(30);
      if (error) throw error;
      const rows = data || [];
      const ids = [...new Set(rows.map(e => e.organizer_id).filter(Boolean))];
      const { data: profs, error: profilesError } = ids.length
        ? await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').in('user_id', ids)
        : { data: [], error: null };
      if (profilesError) throw profilesError;
      const map = {};
      (profs || []).forEach(p => { map[p.user_id] = p; });
      setEvents(rows.map(e => ({
        ...e,
        participant_count: (e.event_attendees || []).filter(a => a.response === 'going').length,
        my_response: (e.event_attendees || []).find(a => a.user_id === session?.user?.id)?.response || null,
        organizer: map[e.organizer_id] || {}
      })));
    } catch (error) {
      console.warn('[KONECTA Eventos] falha ao carregar:', error?.message || error);
      Alert.alert('Eventos', error?.message || 'Não foi possível carregar os eventos.');
      setEvents([]);
    } finally {
      setEventsLoading(false);
    }
  };

  const createEvent = async () => {
    const title = eventTitle.trim();
    if (title.length < 2 || !eventStartsAt.trim()) return Alert.alert('Novo evento', 'Indica um título com pelo menos 2 caracteres e a data do evento.');
    const starts = new Date(eventStartsAt);
    if (Number.isNaN(starts.getTime()) || starts.getTime() < Date.now() - 60000) return Alert.alert('Novo evento', 'A data do evento é inválida ou já passou.');
    setEventBusy(true);
    const now = new Date().toISOString();
    const { data, error } = await supabase.from('events').insert({
      organizer_id: session.user.id, title, description: eventDescription.trim(),
      starts_at: starts.toISOString(), ends_at: starts.toISOString(),
      cover_photo_url: eventCoverUrl || null,
      venue: eventVenue.trim() || 'Angola', format: 'presencial', event_type: eventType === 'workshop' ? 'workshop' : 'event',
      category: 'Comunidade', capacity: 100, visibility: 'public', status: 'scheduled',
      created_at: now, updated_at: now
    }).select().single();
    if (!error && data) {
      await supabase.from('event_attendees').upsert({
        event_id: data.id, user_id: session.user.id, response: 'going', responded_at: now
      }, { onConflict: 'event_id,user_id' });
      setEventTitle(''); setEventDescription(''); setEventVenue(''); setEventType('event'); setShowCreateEvent(false); setEventCoverUrl('');
      await loadEvents();
      Alert.alert(eventType==='workshop'?'Workshop criado':'Evento criado', eventType==='workshop'?'O workshop foi registado na KONECTA.':'O evento foi registado na KONECTA.');
    } else Alert.alert('Eventos', error?.message || 'Não foi possível criar o evento.');
    setEventBusy(false);
  };

  const respondToEvent = async (event, response = 'going') => {
    const currentCount = Number(event.participant_count || 0);
    if (response === 'going' && event.capacity && currentCount >= event.capacity && event.my_response !== 'going') {
      return Alert.alert('Eventos', 'Este evento já atingiu a capacidade.');
    }
    const { error } = await supabase.from('event_attendees').upsert({
      event_id: event.id, user_id: session.user.id, response, responded_at: new Date().toISOString()
    }, { onConflict: 'event_id,user_id' });
    if (error) Alert.alert('Eventos', error.message);
    else await loadEvents();
  };

  return { loadEvents, createEvent, respondToEvent };
}
