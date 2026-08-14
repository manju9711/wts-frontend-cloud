import axios from 'axios';

const getCloudinaryConfig = () => {
    const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !uploadPreset) {
        throw new Error('Cloudinary config (cloud name / upload preset) missing in .env');
    }
    return { cloudName, uploadPreset };
};

export const getResourceType = (file) => {
    const type = (file && file.type) || '';
    if (type.startsWith('image/')) return 'image';
    if (type.startsWith('video/')) return 'video';
    return 'raw';
};

export const uploadToCloudinary = async (file, resourceType = 'auto', folder = 'world-tamil-siragam') => {
    const { cloudName, uploadPreset } = getCloudinaryConfig();
    const data = new FormData();
    data.append('file', file);
    data.append('upload_preset', uploadPreset);
    data.append('folder', folder);
    const response = await axios.post(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, data);
    return response.data.secure_url;
};

export const uploadFileToCloudinary = async (file, folder = 'world-tamil-siragam') => {
    return uploadToCloudinary(file, getResourceType(file), folder);
};

export const getMediaUrl = (url) => {
    if (!url) return '';
    if (typeof url !== 'string') return url;
    if (url.startsWith('http')) return url;
    if (url.startsWith('public/')) return `${process.env.REACT_APP_API_URL}/${url}`;
    return `${process.env.REACT_APP_API_URL}/public/${url.replace(/^uploads\//, '')}`;
};

export const isCloudUrl = (url) => {
    return typeof url === 'string' && url.startsWith('http');
};
