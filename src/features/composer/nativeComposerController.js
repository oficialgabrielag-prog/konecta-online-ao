
const buildCloudinaryImageDeliveryUrl = (sourceUrl, filter = 'original', autoEnhance = false) => {
  if (!sourceUrl || !String(sourceUrl).includes('/image/upload/')) return sourceUrl;
  const transforms = [];
  if (autoEnhance) transforms.push('e_auto_enhance:enhance-colors_true');
  switch (filter) {
    case 'vibrant':
      transforms.push('e_saturation:25', 'e_contrast:10');
      break;
    case 'warm':
      transforms.push('e_sepia:20', 'e_saturation:10');
      break;
    case 'cool':
      transforms.push('co_rgb:78b9ff,e_colorize:12');
      break;
    case 'mono':
      transforms.push('e_grayscale');
      break;
    case 'noir':
      transforms.push('e_grayscale', 'e_contrast:30', 'e_vignette:20');
      break;
    default:
      break;
  }
  if (!transforms.length) return sourceUrl;
  return sourceUrl.replace('/image/upload/', '/image/upload/' + transforms.join(',') + '/');
};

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
        allowsEditing: false,
        quality: 0.65,
        videoMaxDuration: 600
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const limit = kind === 'video' ? 20 * 1024 * 1024 : 10 * 1024 * 1024;
        if (asset.fileSize && asset.fileSize > limit) return Alert.alert('Ficheiro demasiado grande', 'O limite é ' + (kind === 'video' ? '20 MB' : '10 MB') + '.');
        setPickedMedia({ ...asset, kind });
        setVideoPreviewVisible(kind === 'video');
        setVideoTrimStartMs(0);
        setVideoTrimEndMs(kind === 'video' ? Math.round(Number(asset.duration || 0) * 1000) : 0);
        setOriginalAudioVolume(0.8);
        // A seleção de foto ou vídeo entra no mesmo fluxo visual do Studio.
        setTab('Studio');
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
    const fileSize = Number(asset.fileSize || 0);
    const kind = isAudio ? 'music' : isVideo ? 'reel' : (target === 'covers' ? 'cover' : target === 'avatars' ? 'avatar' : target);
    if (isAudio && fileSize > 100 * 1024 * 1024) throw new Error('O áudio ultrapassa o limite de 100 MB.');
    if (isVideo && fileSize > 20 * 1024 * 1024) throw new Error('O vídeo ultrapassa o limite de 20 MB.');
    if (!isVideo && !isAudio && fileSize > 10 * 1024 * 1024) throw new Error('A imagem ultrapassa o limite de 10 MB.');

    // A conta de música é separada da conta principal de imagens e vídeos.
    const cloudName = isAudio
      ? (process.env.EXPO_PUBLIC_CLOUDINARY_MUSIC_CLOUD_NAME || 'dapyoztk')
      : (isVideo
        ? (process.env.EXPO_PUBLIC_CLOUDINARY_VIDEO_CLOUD_NAME || 'r1m5euoh')
        : (process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || 'r1m5euoh'));
    const uploadPreset = isAudio
      ? (process.env.EXPO_PUBLIC_CLOUDINARY_MUSIC_UPLOAD_PRESET || 'konecta_musicas')
      : isVideo
        ? (process.env.EXPO_PUBLIC_CLOUDINARY_VIDEO_UPLOAD_PRESET || 'konecta_videos')
        : (process.env.EXPO_PUBLIC_CLOUDINARY_IMAGE_UPLOAD_PRESET || 'konecta_imagens');
    const resourceType = isAudio || isVideo ? 'video' : 'image';
    const endpoint = 'https://api.cloudinary.com/v1_1/' + cloudName + '/' + resourceType + '/upload';

    setUploadProgress(8);
    const form = new FormData();
    form.append('file', { uri: sourceUri, name: filename, type: mimeType });
    form.append('upload_preset', uploadPreset);
    form.append('folder', isAudio ? 'konecta/music' : isVideo ? 'konecta/reels' : (target === 'covers' ? 'konecta/covers' : target === 'avatars' ? 'konecta/avatars' : 'konecta/posts'));
    form.append('tags', ['konecta', kind, session?.user?.id ? 'user_' + session.user.id : ''].filter(Boolean).join(','));

    // O fetch do Expo atual usa um serializador FormData Web/WinterCG e rejeita
    // partes nativas { uri, name, type } com "Unsupported FormDataPart implementation".
    // XMLHttpRequest mantém o transporte multipart nativo do React Native.
    const uploadPayload = await new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('POST', endpoint);
      request.timeout = isVideo || isAudio ? 180000 : 120000;
      request.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setUploadProgress(Math.min(98, 8 + Math.round((event.loaded / event.total) * 90)));
        }
      };
      request.onload = () => {
        let payload = {};
        try { payload = JSON.parse(request.responseText || '{}'); } catch {}
        if (request.status >= 200 && request.status < 300 && payload.secure_url && payload.public_id) {
          resolve(payload);
          return;
        }
        reject(new Error(
          payload?.error?.message ||
          (request.status ? 'O Cloudinary recusou o ficheiro (HTTP ' + request.status + ').' : 'Não foi possível concluir o envio.')
        ));
      };
      request.onerror = () => reject(new Error('Falha de rede ao enviar o ficheiro. Verifica a ligação e tenta novamente.'));
      request.ontimeout = () => reject(new Error('O envio demorou demasiado tempo. Tenta novamente com uma ligação mais estável.'));
      request.onabort = () => reject(new Error('O envio do ficheiro foi cancelado.'));
      // Não definir Content-Type manualmente: o React Native acrescenta o boundary multipart.
      request.send(form);
    });
    setUploadProgress(100);
    const deliveredUrl = !isVideo && !isAudio
      ? buildCloudinaryImageDeliveryUrl(uploadPayload.secure_url, asset.imageFilter || 'original', asset.imageAutoEnhance === true)
      : uploadPayload.secure_url;
    return {
      url: deliveredUrl,
      originalUrl: uploadPayload.secure_url,
      storageProvider: 'cloudinary',
      storageKey: uploadPayload.public_id
    };
  };


  const chooseEntityCover = async (target) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.85 });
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
      const result = await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:false,quality:0.85});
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
