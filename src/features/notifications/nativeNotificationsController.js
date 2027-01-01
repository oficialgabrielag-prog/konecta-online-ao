import { NATIVE_TAB_BY_ROUTE, resolveKonectaDeepLink } from '../../navigation/deepLinks';
import { KONECTA_COLORS } from '../../design-system/tokens';

export function createNotificationsController({ supabase, Alert, Notifications, Constants, Platform, Linking, loadPostComments, openPublicProfile, resolveStoryPhotoUrl, openStory, state }) {
  const { session, setPushBusy, setPushDeviceToken, setPushStatus, pushDeviceToken, notifications, setNotifications, setNotificationsLoading, isAdmin, setTab, posts, profiles, messages, videos, setSelectedVideo, stories } = state;
const activateNativePush = async (silent = false) => {
    if (!session?.user?.id || (Platform.OS !== 'android' && Platform.OS !== 'ios')) {
      return Alert.alert('Notificações', 'A ativação push está disponível na aplicação Android e iOS instalada.');
    }
    setPushBusy(true);
    try {
      await Promise.all([
        Notifications.setNotificationCategoryAsync('konecta_friend_request', [
          { identifier: 'accept_friend_request', buttonTitle: 'Aceitar', options: { opensAppToForeground: true } },
          { identifier: 'decline_friend_request', buttonTitle: 'Recusar', options: { opensAppToForeground: true, isDestructive: true } }
        ]),
        Notifications.setNotificationCategoryAsync('konecta_message', [
          { identifier: 'reply_message', buttonTitle: 'Responder', textInput: { submitButtonTitle: 'Enviar', placeholder: 'Escreve uma resposta...' }, options: { opensAppToForeground: true } }
        ])
      ]);
      if (Platform.OS === 'android') {
        await Promise.all([
          Notifications.setNotificationChannelAsync('default', {
            name: 'KONECTA', importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250], lightColor: KONECTA_COLORS.primary,
            sound: 'default', enableVibrate: true, enableLights: true
          }),
          Notifications.setNotificationChannelAsync('calls', {
            name: 'Chamadas KONECTA', description: 'Chamadas de voz e videochamadas recebidas',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 400, 250, 400, 250, 400], lightColor: KONECTA_COLORS.primary,
            sound: 'default', enableVibrate: true, enableLights: true,
            lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC
          })
        ]);
      }
      const existing = await Notifications.getPermissionsAsync();
      const permission = existing.status === 'granted' ? existing : (existing.canAskAgain === false ? existing : await Notifications.requestPermissionsAsync());
      if (permission.status !== 'granted') {
        setPushStatus(permission.canAskAgain === false ? 'As notificações estão bloqueadas nas definições do Android. Abre as definições do dispositivo para permitir.' : 'A autorização de notificações ainda não foi concedida.');
        if (!silent && permission.canAskAgain === false) Alert.alert('Permissão bloqueada','Ativa as notificações da KONECTA nas definições do dispositivo.',[{text:'Agora não',style:'cancel'},{text:'Abrir definições',onPress:()=>Linking.openSettings()}]);
        return false;
      }
      const projectId = Constants.easConfig?.projectId || Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId) throw new Error('Falta associar esta aplicação a um projeto EAS. O token push só pode ser emitido depois dessa configuração.');
      const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
      setPushDeviceToken(token);
      const platform = Platform.OS === 'ios' ? 'ios' : 'android';
      const { data: existingDevice, error: lookupError } = await supabase.from('push_devices')
        .select('id').eq('user_id', session.user.id).eq('platform', platform).eq('device_token', token).maybeSingle();
      if (lookupError) throw lookupError;
      const now = new Date().toISOString();
      const result = existingDevice
        ? await supabase.from('push_devices').update({ enabled: true, last_seen_at: now }).eq('id', existingDevice.id).select('id').single()
        : await supabase.from('push_devices').insert({ user_id: session.user.id, device_token: token, platform, enabled: true, last_seen_at: now }).select('id').single();
      if (result.error) throw result.error;
      if (!result.data?.id) throw new Error('O token push foi emitido, mas não foi possível confirmar o registo no Supabase.');
      setPushStatus('Notificações push ativadas neste dispositivo.');
      if (!silent) Alert.alert('Notificações ativadas', 'Este dispositivo já está registado para receber avisos da KONECTA.');
      return true;
    } catch (error) {
      setPushStatus(error?.message || 'Não foi possível ativar notificações push.');
      if (!silent) Alert.alert('Notificações push', error?.message || 'Não foi possível ativar.');
      return false;
    } finally { setPushBusy(false); }
  };


  const deactivateNativePush = async () => {
    if (pushDeviceToken && session?.user?.id) {
      const { error } = await supabase.from('push_devices').update({ enabled:false, last_seen_at:new Date().toISOString() })
        .eq('user_id',session.user.id).eq('device_token',pushDeviceToken);
      if (error) { Alert.alert('Notificações',error.message); return false; }
    }
    setPushStatus('Notificações push desativadas neste dispositivo.');
    return true;
  };


  const loadNotifications = async () => {
    if (!session?.user?.id) return;
    setNotificationsLoading(true);
    const [normal, admin] = await Promise.all([
      supabase.from('notifications').select('id, title, body, actor_id, target_type, target_id, read_at, notification_type, created_at')
        .eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(30),
      supabase.from('admin_message_recipients')
        .select('id, message_id, notification_id, read_at, created_at, admin_messages(id, sender_id, title, body, category, action_url, created_at)')
        .eq('recipient_id', session.user.id).order('created_at', { ascending: false }).limit(15)
    ]);
    const baseItems = normal.data || [];
    const actorIds = [...new Set(baseItems.map(item => item.actor_id).filter(Boolean))];
    const { data: actors } = actorIds.length
      ? await supabase.from('profiles').select('user_id,display_name,avatar_url').in('user_id', actorIds)
      : { data: [] };
    const actorMap = Object.fromEntries((actors || []).map(actor => [actor.user_id, actor]));
    const items = baseItems.map(item => ({
      ...item,
      actor_avatar_url: actorMap[item.actor_id]?.avatar_url || null,
      actor_name: actorMap[item.actor_id]?.display_name || null
    }));
    const seen = new Set(items.map(n => n.id));
    const adminItems = [];
    (admin.data || []).forEach(rec => {
      const msg = Array.isArray(rec.admin_messages) ? rec.admin_messages[0] : rec.admin_messages;
      if (!msg || (rec.notification_id && seen.has(rec.notification_id))) return;
      adminItems.push({
        id: 'adm_' + rec.id, title: msg.title || 'Comunicado KONECTA',
        body: msg.body || '', read_at: rec.read_at, created_at: msg.created_at || rec.created_at,
        action_url: msg.action_url || null, notification_type: msg.category || 'admin_message'
      });
    });
    setNotifications([...items, ...adminItems].sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)));
    setNotificationsLoading(false);
  };


  const markNotificationRead = async (item) => {
    const now = new Date().toISOString();
    const isAdmin = String(item.id).startsWith('adm_');
    const query = isAdmin
      ? supabase.from('admin_message_recipients').update({ read_at: now }).eq('id', String(item.id).slice(4))
      : supabase.from('notifications').update({ read_at: now }).eq('id', item.id).eq('user_id', session.user.id);
    const { error } = await query;
    if (error) Alert.alert('Notificação', error.message);
    else setNotifications(current => current.map(n => n.id === item.id ? { ...n, read_at: now } : n));
  };


  const markAllNotificationsRead = async () => {
    const now = new Date().toISOString();
    const [normal, admin] = await Promise.all([
      supabase.from('notifications').update({read_at:now}).eq('user_id',session.user.id).is('read_at',null),
      supabase.from('admin_message_recipients').update({read_at:now}).eq('recipient_id',session.user.id).is('read_at',null)
    ]);
    if(normal.error||admin.error)return Alert.alert('Notificações',normal.error?.message||admin.error?.message||'Não foi possível atualizar.');
    setNotifications(current=>current.map(n=>({...n,read_at:n.read_at||now})));
  };


  const openNotification = async (item, options = {}) => {
    if (options.markRead !== false && item?.id) await markNotificationRead(item);
    const rawUrl = typeof item?.action_url === 'string' ? item.action_url : (typeof item?.url === 'string' ? item.url : '');
    const internalUrl = rawUrl.startsWith('/') ? 'https://konectaangola.online' + rawUrl : rawUrl;
    const route = resolveKonectaDeepLink(internalUrl);
    const target = String(item?.target_type || item?.type || '').toLowerCase();
    const targetId = item?.target_id || item?.content_id || item?.id_target || null;

    if (route?.type === 'video' || (!route && target.includes('video'))) {
      const videoId = route?.params?.id || targetId;
      if (videoId) {
        const { data: video, error } = await supabase.from('videos')
          .select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status')
          .eq('id', videoId).maybeSingle();
        if (error) return Alert.alert('Notificação', error.message);
        if (video) {
          const [postRes, trackRes, authorRes] = await Promise.all([
            video.post_id ? supabase.from('posts').select('id,body').eq('id', video.post_id).maybeSingle() : Promise.resolve({data:null}),
            video.music_track_id ? supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id', video.music_track_id).maybeSingle() : Promise.resolve({data:null}),
            video.author_id ? supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id', video.author_id).maybeSingle() : Promise.resolve({data:null})
          ]);
          setSelectedVideo({...video,caption:postRes.data?.body || '',music_track:trackRes.data || null,author:authorRes.data || {}});
          setTab('Vídeos');
          return;
        }
      }
    }

    if (route?.type === 'post' || (!route && target.includes('post'))) {
      const postId = route?.params?.id || targetId;
      if (postId) {
        const { data: post, error } = await supabase.from('posts')
          .select('id,body,author_id,created_at,music_track_id,status')
          .eq('id', postId).maybeSingle();
        if (error) return Alert.alert('Notificação', error.message);
        if (post) {
          const [mediaRes, videoRes, trackRes] = await Promise.all([
            supabase.from('post_media').select('post_id,media_url,media_type,position').eq('post_id', postId).order('position',{ascending:true}),
            supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').eq('post_id', postId).eq('status','published').maybeSingle(),
            post.music_track_id ? supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id', post.music_track_id).maybeSingle() : Promise.resolve({data:null})
          ]);
          if (videoRes.data) {
            const video = videoRes.data;
            const [track, author] = await Promise.all([
              video.music_track_id ? supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id',video.music_track_id).maybeSingle() : Promise.resolve({data:trackRes.data}),
              video.author_id ? supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',video.author_id).maybeSingle() : Promise.resolve({data:null})
            ]);
            setSelectedVideo({...video,caption:post.body || '',music_track:track.data || trackRes.data || null,author:author.data || {}});
            setTab('Vídeos');
            return;
          }
          const image = (mediaRes.data || []).find(media => media.media_type === 'image')?.media_url || null;
          await loadPostComments(postId,{post:{...post,image_url:image,video_url:null,music_track:trackRes.data || null}});
          return;
        }
      }
    }

    if (route?.type === 'public-profile' && route.params?.username) {
      const { data, error } = await supabase.from('profiles').select('user_id').eq('username',route.params.username).maybeSingle();
      if (error) return Alert.alert('Perfil',error.message);
      if (data?.user_id) { openPublicProfile(data.user_id); return; }
    }
    if (route?.type === 'story' && route.params?.id) {
      let story = stories.find(entry => String(entry.id) === String(route.params.id));
      if (!story) {
        const { data } = await supabase.from('stories').select('id,author_id,caption,photo_url,storage_provider,storage_key,music_track_id,music_url,music_title,music_start_ms,music_end_ms,music_volume,created_at,expires_at').eq('id',route.params.id).maybeSingle();
        if (data) {
          const { data: author } = await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',data.author_id).maybeSingle();
          story = {...data,author:author || {},photo_url:await resolveStoryPhotoUrl(data)};
        }
      }
      if (story) { setTab('Histórias'); await openStory(story); return; }
    }

    if (route?.type && NATIVE_TAB_BY_ROUTE[route.type]) {
      setTab(NATIVE_TAB_BY_ROUTE[route.type]);
      return;
    }
    if (target.includes('message') || rawUrl.toLowerCase().includes('messages')) { setTab('Mensagens'); return; }
    if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
      if (route) { setTab(NATIVE_TAB_BY_ROUTE[route.type] || 'Início'); return; }
      try { await Linking.openURL(rawUrl); } catch { Alert.alert('Notificação','Não foi possível abrir o destino.'); }
      return;
    }
    if (target.includes('post') || target.includes('video')) setTab('Início');
    else setTab('Notificações');
  };


  return { activateNativePush, deactivateNativePush, loadNotifications, markNotificationRead, markAllNotificationsRead, openNotification };
}
