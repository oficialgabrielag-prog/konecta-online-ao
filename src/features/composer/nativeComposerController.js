
export function createComposerController({ supabase, Alert, ImagePicker, fetchImpl, FormDataImpl, loadFeed, state }) {
  const { setPickedMedia, setVideoPreviewVisible, setVideoTrimStartMs, setVideoTrimEndMs, setOriginalAudioVolume, videos, session, posts, setUploadProgress, events, setEventCoverUrl, projects, setProjectCoverUrl, setOrganizationMediaBusy, organizations, setOrganizationLogoUrl, setOrganizationCoverUrl, organizationMediaBusy, setTab, draft, setDraft, pickedMedia, shareToMedlink, setShareToMedlink, isProductPost, setIsProductPost, productPrice, setProductPrice, productPhone, setProductPhone, productUrl, setProductUrl, videoTrimStartMs, videoTrimEndMs, originalAudioVolume, pickedMusicTrack, setPickedMusicTrack, musicTrimStartMs, musicTrimEndMs, musicVolume, setPublishing } = state;
  const fetch = fetchImpl;
  const FormData = FormDataImpl;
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
    const mimeType = asset.mimeType || (isAudio ? 'audio/mp4' : isVideo ? 'video/mp4' : 'image/jpeg');
    setUploadProgress(5);
    let r2Error = null;
    // Em Android, converter vídeos grandes para Blob no JavaScript pode duplicar
    // a memória do ficheiro e encerrar o processo. Enviar vídeos por multipart nativo.
    if (!isVideo) {
      try {
        const localFile = await fetch(asset.uri);
        const fileBlob = await localFile.blob();
        const response = await fetch('https://konecta-r2-media.oficialgabrielag.workers.dev/?kind=' + encodeURIComponent(target), {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + session.access_token, 'Content-Type': mimeType },
          body: fileBlob
        });
        const payload = await response.json();
        if (!response.ok || !payload.publicUrl) throw new Error(payload?.error || 'Falha no envio para Cloudflare R2.');
        setUploadProgress(100);
        return { url: payload.publicUrl, storageProvider: 'r2', storageKey: payload.storageKey || payload.objectKey };
      } catch (error) {
        r2Error = error;
      }
    }
    {
      // Cloudinary multipart nativo evita criar uma segunda cópia Blob de vídeos grandes.
      const form = new FormData();
      form.append('file', { uri: asset.uri, name: asset.fileName || (isAudio ? 'konecta-audio.m4a' : isVideo ? 'konecta-video.mp4' : 'konecta-image.jpg'), type: mimeType });
      form.append('upload_preset', (isVideo || isAudio) ? 'konecta_videos' : 'konecta_imagens');
      form.append('folder', 'konecta/' + target);
      form.append('tags', 'konecta,' + target + ',' + (isAudio ? 'audio' : isVideo ? 'video' : 'image') + ',user_' + session.user.id);
      const resourceType = (isVideo || isAudio) ? 'video' : 'image';
      const response = await fetch('https://api.cloudinary.com/v1_1/qe3ptsoj/' + resourceType + '/upload', { method: 'POST', body: form });
      const payload = await response.json();
      if (!response.ok || !payload.secure_url) throw new Error(payload?.error?.message || r2Error?.message || 'Falha no envio para Cloudflare R2 e Cloudinary.');
      setUploadProgress(100);
      return { url: payload.secure_url, storageProvider: 'cloudinary', storageKey: payload.public_id || null };
    }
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
