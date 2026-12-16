import axios from 'axios';
import api from '../api/client';

/**
 * Uploads an image or video directly from the browser to Cloudinary
 * using a short-lived signature from our backend (bypasses Vercel 4.5MB limit).
 */
export async function uploadToCloudinary(file, resourceType = 'image', onProgress) {
  const sigRes = await api.post('/upload/signature', { resourceType });
  const { timestamp, signature, folder, cloudName, apiKey } = sigRes.data;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('folder', folder);

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

  const uploadRes = await axios.post(endpoint, formData, {
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        const pct = Math.round((evt.loaded * 100) / evt.total);
        onProgress(pct);
      }
    },
  });

  return {
    url: uploadRes.data.secure_url,
    publicId: uploadRes.data.public_id,
  };
}

/**
 * Public guest checkout upload for bank transfer payment slips (images up to 5MB).
 */
export async function uploadSlipToCloudinary(file, onProgress) {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please select an image file (JPG, PNG, or WEBP) of your payment slip.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Payment slip image must be under 5 MB.');
  }

  const sigRes = await api.post('/upload/slip-signature');
  const { timestamp, signature, folder, cloudName, apiKey } = sigRes.data;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('folder', folder);

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

  const uploadRes = await axios.post(endpoint, formData, {
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        const pct = Math.round((evt.loaded * 100) / evt.total);
        onProgress(pct);
      }
    },
  });

  return {
    url: uploadRes.data.secure_url,
    publicId: uploadRes.data.public_id,
  };
}
