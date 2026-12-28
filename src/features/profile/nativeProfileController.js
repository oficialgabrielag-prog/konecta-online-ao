import * as ImagePicker from 'expo-image-picker';
import { resolveNativeVideoPlaybackUrl } from '../videos/nativeVideosService';

export function createProfileController({ supabase, Alert, state, uploadToStorage }) {
  const {
    session, tab, setPublicProfileReturnTab, setPublicProfileId, setTab,
    setMyProfile, setProfileNameDraft, setProfileUsernameDraft, setProfileStats,
    setProfilePosts, followingIds, setFollowingIds, setAvatarSaving,
    profileNameDraft, profileUsernameDraft, setProfileSaving
  } = state;

  const loadMyProfile = async () => {
    const userId = session?.user?.id;
    if (!userId) return null;
    try {
      const { data, error } = await supabase.from('profiles')
        .select('user_id, display_name, username, avatar_url, cover_url, bio, province, municipality, is_verified')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      setMyProfile(data || null);
      setProfileNameDraft(data?.display_name || '');
      setProfileUsernameDraft(data?.username || '');
      return data || null;
    } catch (error) {
      console.warn('[KONECTA Profile] load identity:', error?.message || error);
      Alert.alert('Perfil', error?.message || 'Não foi possível carregar os teus dados de perfil.');
      return null;
    }
  };

  const openPublicProfile = (targetUserId) => {
    if (!targetUserId) return;
    if (tab !== 'Perfil Público') setPublicProfileReturnTab(tab);
    setPublicProfileId(targetUserId);
    setTab('Perfil Público');
  };

  const loadProfileOverview = async () => {
    const userId = session?.user?.id;
    if (!userId) return;
    try {
      const [postCount, followerCount, followingCount, ownPosts, profileViews] = await Promise.all([
        supabase.from('posts').select('id', { count: 'exact', head: true })
          .eq('author_id', userId).eq('status', 'published'),
        supabase.from('follows').select('follower_id', { count: 'exact', head: true })
          .eq('following_id', userId),
        supabase.from('follows').select('following_id', { count: 'exact', head: true })
          .eq('follower_id', userId),
        supabase.from('posts').select('id, body, created_at, status')
          .eq('author_id', userId).eq('status', 'published')
          .order('created_at', { ascending: false }).limit(35),
        supabase.from('profile_views').select('id', { count: 'exact', head: true }).eq('profile_id', userId)
      ]);

      if (postCount.error) throw postCount.error;
      if (ownPosts.error) throw ownPosts.error;
      if (followerCount.error) throw followerCount.error;
      if (followingCount.error) throw followingCount.error;
      if (profileViews.error) console.warn('[KONECTA Profile] profile views:', profileViews.error.message);

      setProfileStats({
        posts: postCount.count || 0,
        followers: followerCount.count || 0,
        following: followingCount.count || 0,
        views: profileViews.count || 0
      });

      const rows = ownPosts.data || [];
      const postIds = rows.map(post => post.id).filter(Boolean);
      const videosQuery = supabase.from('videos')
        .select('id, post_id, author_id, video_url, thumbnail_url, storage_provider, storage_key, created_at, status')
        .eq('author_id', userId)
        .eq('status', 'published');

      const [mediaResult, videoResult, reactionsResult] = await Promise.all([
        postIds.length
          ? supabase.from('post_media').select('post_id,media_url,media_type,position')
              .in('post_id', postIds).order('position', { ascending: true })
          : Promise.resolve({ data: [], error: null }),
        videosQuery.order('created_at', { ascending: false }).limit(60),
        postIds.length
          ? supabase.from('post_reactions').select('post_id').in('post_id', postIds)
          : Promise.resolve({ data: [], error: null })
      ]);

      if (videoResult.error) throw videoResult.error;
      if (reactionsResult.error) console.warn('[KONECTA Profile] reaction metrics:', reactionsResult.error.message);
      const likesByPost = {};
      (reactionsResult.data || []).forEach(reaction => { likesByPost[String(reaction.post_id)] = (likesByPost[String(reaction.post_id)] || 0) + 1; });
      if (mediaResult.error) {
        console.warn('[KONECTA Profile] media lookup:', mediaResult.error.message);
      }

      const imageByPost = {};
      (mediaResult.data || []).forEach(media => {
        if (!imageByPost[media.post_id] && media.media_type === 'image') {
          imageByPost[media.post_id] = media.media_url;
        }
      });

      const videoByPost = {};
      const ownVideos = (videoResult.data || []).filter(video =>
        video?.video_url &&
        video.status === 'published' &&
        String(video.author_id) === String(userId)
      ).map(video => ({ ...video, video_url: resolveNativeVideoPlaybackUrl(video) }));
      ownVideos.forEach(video => {
        if (video.post_id) videoByPost[String(video.post_id)] = video;
      });

      // A legenda pertence à publicação associada, não à tabela videos.
      // Consultar videos.caption provoca erro em instalações cujo schema não tem essa coluna.
      const videoPostIds = [...new Set(ownVideos.map(video => video.post_id).filter(Boolean))];
      const videoPostsResult = videoPostIds.length
        ? await supabase.from('posts').select('id, body').in('id', videoPostIds)
        : { data: [], error: null };
      if (videoPostsResult.error) throw videoPostsResult.error;
      const videoCaptionByPost = {};
      (videoPostsResult.data || []).forEach(post => {
        videoCaptionByPost[String(post.id)] = post.body || '';
      });

      const postRows = rows.map(post => ({
        ...post,
        image_url: imageByPost[post.id] || null,
        video: videoByPost[String(post.id)] || null,
        likes_count: likesByPost[String(post.id)] || 0
      }));

      const attachedVideoPosts = new Set(
        postRows.filter(post => post.video?.video_url).map(post => String(post.id))
      );
      const standaloneVideos = ownVideos
        .filter(video => !video.post_id || !attachedVideoPosts.has(String(video.post_id)))
        .map(video => ({
          id: video.post_id || 'video:' + String(video.id),
          body: videoCaptionByPost[String(video.post_id)] || '',
          created_at: video.created_at,
          status: 'published',
          image_url: video.thumbnail_url || null,
          video,
          likes_count: 0
        }));

      setProfilePosts(
        [...postRows, ...standaloneVideos].sort(
          (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
        )
      );
    } catch (error) {
      console.warn('[KONECTA Profile] load overview:', error?.message || error);
      Alert.alert('Perfil', error?.message || 'Não foi possível carregar as publicações do teu perfil.');
      setProfilePosts([]);
    }
  };

  const toggleFollow = async (targetId) => {
    if (!session?.user?.id || !targetId || targetId === session.user.id) return;
    const already = followingIds.includes(targetId);
    const result = already
      ? await supabase.from('follows').delete().match({ follower_id: session.user.id, following_id: targetId })
      : await supabase.from('follows').insert({ follower_id: session.user.id, following_id: targetId });
    if (result.error && result.error.code !== '23505') return Alert.alert('Seguir', result.error.message);
    setFollowingIds(current => already ? current.filter(id => id !== targetId) : [...current, targetId]);
  };

  const changeAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.65
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 10 * 1024 * 1024) {
        return Alert.alert('Imagem demasiado grande', 'O limite é 10 MB.');
      }
      setAvatarSaving(true);
      const uploadedAvatar = await uploadToStorage({ ...asset, kind: 'image' }, 'avatars');
      const { error } = await supabase.from('profiles')
        .update({ avatar_url: uploadedAvatar.url }).eq('user_id', session.user.id);
      if (error) throw error;
      await loadMyProfile();
      Alert.alert('Perfil', 'Fotografia atualizada.');
    } catch (error) {
      Alert.alert('Fotografia de perfil', error?.message || 'Não foi possível atualizar.');
    } finally {
      setAvatarSaving(false);
    }
  };


  const changeCover = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsEditing: true, aspect: [16, 5], quality: 0.72
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 12 * 1024 * 1024) {
        return Alert.alert('Imagem demasiado grande', 'O limite da capa é 12 MB.');
      }
      setAvatarSaving(true);
      const uploadedCover = await uploadToStorage({ ...asset, kind: 'image' }, 'profile-covers');
      const { error } = await supabase.from('profiles')
        .update({ cover_url: uploadedCover.url }).eq('user_id', session.user.id);
      if (error) throw error;
      await loadMyProfile();
      Alert.alert('Perfil', 'Capa atualizada.');
    } catch (error) {
      Alert.alert('Capa do perfil', error?.message || 'Não foi possível atualizar a capa.');
    } finally {
      setAvatarSaving(false);
    }
  };

  const saveProfile = async () => {
    const display_name = String(profileNameDraft || '').trim();
    const username = String(profileUsernameDraft || '').trim().replace(/^@/, '').toLowerCase();
    if (!display_name) return Alert.alert('Perfil', 'Indica o teu nome.');
    if (username && !/^[a-z0-9._]{3,30}$/.test(username)) {
      return Alert.alert('Perfil', 'O nome de utilizador deve ter 3 a 30 caracteres: letras, números, ponto ou underscore.');
    }
    setProfileSaving(true);
    try {
      const { error } = await supabase.from('profiles')
        .update({ display_name, username: username || null })
        .eq('user_id', session.user.id);
      if (error) throw error;
      await loadMyProfile();
      Alert.alert('Perfil', 'Perfil atualizado.');
    } catch (error) {
      Alert.alert('Perfil', error?.message || 'Não foi possível atualizar o perfil.');
    } finally {
      setProfileSaving(false);
    }
  };

  return { loadMyProfile, openPublicProfile, loadProfileOverview, toggleFollow, changeAvatar, changeCover, saveProfile };
}
