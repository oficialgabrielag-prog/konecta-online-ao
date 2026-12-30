
export function createComposerController({ supabase, Alert, ImagePicker, fetchImpl, FormDataImpl, loadFeed, state }) {
  const { setPickedMedia, setVideoPreviewVisible, setVideoTrimStartMs, setVideoTrimEndMs, setOriginalAudioVolume, videos, session, posts, setUploadProgress, events, setEventCoverUrl, projects, setProjectCoverUrl, setOrganizationMediaBusy, organizations, setOrganizationLogoUrl, setOrganizationCoverUrl, organizationMediaBusy, setTab, draft, setDraft, pickedMedia, shareToMedlink, setShareToMedlink, isProductPost, setIsProductPost, productPrice, setProductPrice, productPhone, setProductPhone, productUrl, setProductUrl, videoTrimStartMs, videoTrimEndMs, originalAudioVolume, pickedMusicTrack, setPickedMusicTrack, musicTrimStartMs, musicTrimEndMs, musicVolume, setPublishing } = state;
  const fetch = fetchImpl;
  const FormData = FormDataImpl;
const resolveUploadMime = (asset, kind) => {
    const raw = String(asset?.mimeType || '').split(';')[0].trim().toLowerCase();
    const name = String(asset?.fileName || asset?.uri || '').toLowerCase();
    const ext = name.match(/\.([a-z0-9]{2,8})(?:[?#].*)?$/)?.[1] || '';
    const byExt = {
      jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',heic:'image/heic',heif:'image/heif',avif:'image/avif',
      mp4:'video/mp4',m4v:'video/x-m4v',mov:'video/quicktime',webm:'video/webm',mkv:'video/x-matroska','3gp':'video/3gpp',
      mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg'
    };
    const inferred = byExt[ext] || '';
    if (kind === 'video') return raw.startsWith('video/') ? raw : (inferred.startsWith('video/') ? inferred : 'video/mp4');
    if (kind === 'audio') return raw.startsWith('audio/') ? raw : (inferred.startsWith('audio/') ? inferred : 'audio/mp4');
    return raw.startsWith('image/') ? raw : (inferred.startsWith('image/') ? inferred : 'image/jpeg');
  };

const chooseMedia = async (kind) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria para selecionar ficheiros.');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: kind === 'video' ? ['videos'] : ['images'],
        allowsEditing: kind === 'image',
        quality: 0.65,
        videoMaxDuration: 600
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const limit = kind === 'video' ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
        if (asset.fileSize && asset.fileSize > limit) return Alert.alert('Ficheiro demasiado grande', 'O limite é ' + (kind === 'video' ? '100 MB' : '10 MB') + '.');
        setPickedMedia({ ...asset, kind });
        setVideoPreviewVisible(kind === 'video');
        setVideoTrimStartMs(0);
        setVideoTrimEndMs(kind === 'video' ? Math.round(Number(asset.duration || 0) * 1000) : 0);
        setOriginalAudioVolume(0.8);
      }
    } catch (error) { Alert.alert('Galeria', error?.message || 'Não foi possível abrir a galeria.'); }
  };


  const uploadToStorage = async (asset, target = 'posts') => {
    const isVideo = asset.kind === 'video';
    const isAudio = asset.kind === 'audio';
    const mimeType = resolveUploadMime(asset, isAudio ? 'audio' : isVideo ? 'video' : 'image');
    const filename = asset.fileName || (isAudio ? 'konecta-audio.m4a' : isVideo ? 'konecta-video.mp4' : 'konecta-image.jpg');
    const sourceUri = String(asset.uri || '');
    if (!sourceUri) throw new Error('O ficheiro selecionado não tem um caminho local válido.');
    const fileResponse = await fetch(sourceUri);
    if (!fileResponse.ok) throw new Error('Não foi possível ler o ficheiro selecionado.');
    const fileBlob = await fileResponse.blob();
    const fileSize = Number(asset.fileSize || fileBlob.size || 0);
    const kind = isAudio ? 'music' : isVideo ? 'reel' : (target === 'covers' ? 'cover' : target === 'avatars' ? 'avatar' : target);
    setUploadProgress(5);
    const worker = 'https://konecta-r2-media.oficialgabrielag.workers.dev';
    const authResponse = await fetch(worker + '/upload/authorize', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, contentType: mimeType, sizeBytes: fileSize, filename })
    });
    const authorization = await authResponse.json();
    if (!authResponse.ok || !authorization.uploadUrl || !authorization.publicUrl) {
      throw new Error(authorization?.error || 'Não foi possível autorizar o envio da mídia.');
    }
    setUploadProgress(12);
    const uploadResponse = await fetch(authorization.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': mimeType },
      body: fileBlob
    });
    const uploadStatus = uploadResponse.status;
    let uploadPayload = {};
    try { uploadPayload = await uploadResponse.json(); } catch {}
    if (!uploadResponse.ok) {
      throw new Error(uploadPayload?.error || 'O armazenamento não aceitou o ficheiro (' + uploadStatus + ').');
    }
    setUploadProgress(100);
    return { url: authorization.publicUrl, storageProvider: 'r2', storageKey: authorization.objectKey || null };
  };


  const chooseEntityCover = async (target) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [16, 9], quality: 0.8 });
      if (result.canceled || !result.assets?.[0]) return;
      setOrganizationMediaBusy(true);
      const uploaded = await uploadToStorage({ ...result.assets[0], kind: 'image' }, target);
      if (target === 'events') setEventCoverUrl(uploaded.url);
      if (target === 'projects') setProjectCoverUrl(uploaded.url);
    } catch (error) {
      Alert.alert('Imagem de capa', error?.message || 'Não foi possível carregar a imagem.');
    } finally { setOrganizationMediaBusy(false); }
  };


  const chooseOrganizationAsset = async (kind) => {
    if (organizationMediaBusy) return;
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:kind==='cover'?[16,9]:[1,1],quality:0.72});
      if (result.canceled || !result.assets?.[0]) return;
      setOrganizationMediaBusy(true);
      const uploaded = await uploadToStorage({...result.assets[0],kind:'image'},'organizations');
      if (kind === 'cover') setOrganizationCoverUrl(uploaded.url);
      else setOrganizationLogoUrl(uploaded.url);
    } catch (error) {
      Alert.alert('Organização', error?.message || 'Não foi possível carregar a imagem.');
    } finally { setOrganizationMediaBusy(false); }
  };


  const publishPost = async (confirmedPreview = false, previewSettings = null) => {
    if (pickedMedia?.kind === 'video' && !confirmedPreview) { setVideoPreviewVisible(true); return; }
    const body = draft.trim();
    if (!body && !pickedMedia && !pickedMusicTrack) return;
    if (isProductPost && (!pickedMedia || !['image','video'].includes(pickedMedia.kind))) return Alert.alert('Produto','Para anunciar um produto, seleciona primeiro uma fotografia ou vídeo.');
    const parsedProductPrice = productPrice.trim() ? Number(productPrice.replace(',', '.')) : null;
    if (isProductPost && (!Number.isFinite(parsedProductPrice) || parsedProductPrice <= 0)) return Alert.alert('Preço do produto','Indica um preço válido e superior a zero.');
    const normalizedProductUrl = productUrl.trim();
    if (isProductPost && normalizedProductUrl && !/^https?:\/\//i.test(normalizedProductUrl)) return Alert.alert('Link do produto','O link deve começar por https:// ou http://.');
    if (!session?.user?.id) return Alert.alert('Sessão necessária', 'Inicia sessão para publicar.');
    setPublishing(true); setUploadProgress(0); setTab('Processando');
    let postId = null;
    try {
      const uploadedMedia = pickedMedia ? await uploadToStorage(pickedMedia, pickedMedia.kind === 'video' ? 'videos' : 'posts') : null;
      const mediaUrl = uploadedMedia?.url || null;
      const isVideo = pickedMedia?.kind === 'video';
      postId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch => {
        const r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3 | 8)).toString(16);
      });
      const now = new Date().toISOString();
      const { error } = await supabase.from('posts').insert({
        id: postId, body, author_id: session.user.id, status: 'review',
        visibility: 'public', share_to_medlink: shareToMedlink, created_at: now, updated_at: now,
        music_track_id: pickedMusicTrack?.id || null,
        music_start_ms: Math.max(0, Number(pickedMusicTrack ? (previewSettings?.musicStartMs ?? musicTrimStartMs) : 0) || 0),
        music_end_ms: pickedMusicTrack ? (previewSettings?.musicEndMs ?? musicTrimEndMs) : null,
        music_volume: pickedMusicTrack ? (previewSettings?.musicVolume ?? musicVolume ?? 1) : 1,
        is_product: isProductPost,
        product_price: isProductPost ? parsedProductPrice : null,
        product_currency: 'AOA',
        product_phone: isProductPost && productPhone.trim() ? productPhone.trim() : null,
        product_url: isProductPost && normalizedProductUrl ? normalizedProductUrl : null
      });
      if (error) throw error;
      if (mediaUrl && isVideo) {
        const thumbnailUrl = uploadedMedia?.storageProvider === 'cloudinary'
          ? mediaUrl.replace('/video/upload/', '/video/upload/so_0/').replace(/\.(mp4|mov|webm|m4v|mkv)(\?.*)?$/i, '.jpg')
          : null;
        const { error: videoError } = await supabase.from('videos').insert({
          post_id: postId, author_id: session.user.id, video_url: mediaUrl,
          thumbnail_url: thumbnailUrl,
          original_file_name: pickedMedia?.fileName || null,
          mime_type: pickedMedia?.mimeType || 'video/mp4',
          file_size_bytes: pickedMedia?.fileSize || null,
          duration_ms: pickedMedia?.duration ? Math.round(pickedMedia.duration * 1000) : null,
          width: pickedMedia?.width || null, height: pickedMedia?.height || null,
          status: 'review', storage_provider: uploadedMedia?.storageProvider || 'cloudinary', storage_key: uploadedMedia?.storageKey || null,
          video_start_ms: previewSettings?.videoStartMs ?? videoTrimStartMs,
          video_end_ms: previewSettings?.videoEndMs ?? videoTrimEndMs,
          original_audio_volume: previewSettings?.originalVolume ?? originalAudioVolume,
          video_volume: previewSettings?.originalVolume ?? originalAudioVolume,
          music_url: pickedMusicTrack?.audio_url || null,
          music_title: pickedMusicTrack?.title || null,
          music_start_ms: pickedMusicTrack ? (previewSettings?.musicStartMs ?? musicTrimStartMs) : null,
          music_end_ms: pickedMusicTrack ? (previewSettings?.musicEndMs ?? musicTrimEndMs) : null,
          music_volume: pickedMusicTrack ? (previewSettings?.musicVolume ?? musicVolume) : null
        });
        if (videoError) throw videoError;
      } else if (mediaUrl) {
        const { error: mediaError } = await supabase.from('post_media').insert({
          post_id: postId, media_url: mediaUrl, media_type: 'image', position: 0, created_at: now,
          storage_provider: uploadedMedia?.storageProvider || 'cloudinary', storage_key: uploadedMedia?.storageKey || null
        });
        if (mediaError) throw mediaError;
      }
      // A trigger do Supabase encaminha automaticamente posts em review para a fila de moderação.
      setDraft(''); setPickedMedia(null); setPickedMusicTrack(null); setShareToMedlink(false); setIsProductPost(false); setProductPrice(''); setProductPhone(''); setProductUrl(''); setVideoPreviewVisible(false); setVideoTrimStartMs(0); setVideoTrimEndMs(0); setTab('Início');
      await loadFeed(true);
      Alert.alert('Enviado para análise', 'A publicação ficará visível depois da aprovação da moderação.');
    } catch (error) {
      setTab('Criar');
      Alert.alert('Publicação', error?.message || 'Não foi possível enviar a publicação.');
      if (postId) console.warn('A publicação pode ter sido criada antes do erro. ID:', postId);
    } finally { setPublishing(false); setUploadProgress(0); }
  };


  return { chooseMedia, uploadToStorage, chooseEntityCover, chooseOrganizationAsset, publishPost };
}
