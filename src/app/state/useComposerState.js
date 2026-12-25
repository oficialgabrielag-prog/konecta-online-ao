import { useRef, useState } from 'react';

export function useComposerState() {
  const [draft, setDraft] = useState('');
  const [pickedMedia, setPickedMedia] = useState(null);
  const [shareToMedlink, setShareToMedlink] = useState(false);
  const [isProductPost, setIsProductPost] = useState(false);
  const [productPrice, setProductPrice] = useState('');
  const [productPhone, setProductPhone] = useState('');
  const [productUrl, setProductUrl] = useState('');
  const [videoPreviewVisible, setVideoPreviewVisible] = useState(false);
  const [videoTrimStartMs, setVideoTrimStartMs] = useState(0);
  const [videoTrimEndMs, setVideoTrimEndMs] = useState(0);
  const [originalAudioVolume, setOriginalAudioVolume] = useState(0.8);
  const [pickedMusicTrack, setPickedMusicTrack] = useState(null);
  const [musicTrimStartMs, setMusicTrimStartMs] = useState(0);
  const [musicTrimEndMs, setMusicTrimEndMs] = useState(0);
  const [musicVolume, setMusicVolume] = useState(0.8);
  const [publishing, setPublishing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  return {
    draft,
    setDraft,
    pickedMedia,
    setPickedMedia,
    shareToMedlink,
    setShareToMedlink,
    isProductPost,
    setIsProductPost,
    productPrice,
    setProductPrice,
    productPhone,
    setProductPhone,
    productUrl,
    setProductUrl,
    videoPreviewVisible,
    setVideoPreviewVisible,
    videoTrimStartMs,
    setVideoTrimStartMs,
    videoTrimEndMs,
    setVideoTrimEndMs,
    originalAudioVolume,
    setOriginalAudioVolume,
    pickedMusicTrack,
    setPickedMusicTrack,
    musicTrimStartMs,
    setMusicTrimStartMs,
    musicTrimEndMs,
    setMusicTrimEndMs,
    musicVolume,
    setMusicVolume,
    publishing,
    setPublishing,
    uploadProgress,
    setUploadProgress
  };
}
