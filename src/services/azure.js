import { validateImageFile } from '../utils/imageProcessing';
import { auth } from './firebase';

// Uploads go through the 10TV media service, which checks the person is a signed-in
// creator or admin and holds the storage key. No storage key is kept on the website.
const MEDIA_SERVICE = 'https://tentvnews-media.firstacc30.workers.dev';
const AZURE_STORAGE_ACCOUNT = 'imagestorefortentvnews';
const AZURE_CONTAINER = 'images';
const AZURE_BASE = `https://${AZURE_STORAGE_ACCOUNT}.blob.core.windows.net/${AZURE_CONTAINER}`;

const signInToken = async () => {
    const user = auth.currentUser;
    if (!user) throw new Error('Please sign in again');
    return user.getIdToken();
};

/**
 * Upload a picture. `folder` ending in "/inline" means a picture inside the story,
 * anything else is the cover picture.
 */
export const uploadImage = async (file, folder = 'articles', onProgress = null) => {
    try {
        const validation = validateImageFile(file);
        if (!validation.isValid) {
            return { success: false, error: validation.errors.join(', ') };
        }
        const purpose = String(folder).endsWith('/inline') ? 'inline' : 'cover';
        const type = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
        const token = await signInToken();

        const result = await new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            if (onProgress) {
                xhr.upload.addEventListener('progress', (e) => {
                    if (e.lengthComputable) onProgress((e.loaded / e.total) * 100);
                });
            }
            xhr.addEventListener('load', () => {
                let body = {};
                try { body = JSON.parse(xhr.responseText || '{}'); } catch { /* not JSON */ }
                if (xhr.status === 200 && body.url) resolve(body);
                else reject(new Error(body.error || `Upload failed (${xhr.status})`));
            });
            xhr.addEventListener('error', () => reject(new Error('Network error during upload')));
            xhr.open('PUT', `${MEDIA_SERVICE}/upload?purpose=${purpose}`);
            xhr.setRequestHeader('Authorization', `Bearer ${token}`);
            xhr.setRequestHeader('Content-Type', type);
            xhr.send(file);
        });

        return { success: true, url: result.url, blobPath: result.key };
    } catch (error) {
        console.error('Upload error:', error);
        return { success: false, error: error.message };
    }
};

/**
 * Get public blob URL
 */
export const getImageUrl = (blobPath) => {
    return `${AZURE_BASE}/${blobPath}`;
};

/**
 * Legacy function for backward compatibility
 * Now just calls uploadImage directly
 */
export const requestSasToken = async (folder, filename) => {
    console.warn('requestSasToken is deprecated - using direct upload instead');
    return { success: false, error: 'Use uploadImage() directly instead' };
};

/**
 * Legacy function for backward compatibility
 */
export const uploadImageToAzure = async (file, sasUrl, onProgress = null) => {
    console.warn('uploadImageToAzure is deprecated - using direct upload instead');
    return uploadImage(file, 'articles', onProgress);
};

/**
 * Delete a picture (only the person who uploaded it, or an admin, may)
 */
export const deleteBlob = async (blobPath) => {
    try {
        const response = await fetch(`${MEDIA_SERVICE}/delete`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${await signInToken()}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: `${AZURE_BASE}/${blobPath}` })
        });
        if (response.ok) return { success: true };
        const body = await response.json().catch(() => ({}));
        return { success: false, error: body.error || `Delete failed with status ${response.status}` };
    } catch (error) {
        console.error('Delete error:', error);
        return { success: false, error: error.message };
    }
};

/**
 * Extract blob path from Azure URL
 */
export const extractBlobPath = (url) => {
    if (!url) return null;

    try {
        const urlObj = new URL(url);
        const hostname = `${AZURE_STORAGE_ACCOUNT}.blob.core.windows.net`;

        if (urlObj.hostname === hostname) {
            // Extract path: /container/folder/file.jpg -> folder/file.jpg
            const pathParts = urlObj.pathname.split('/');
            if (pathParts.length > 2 && pathParts[1] === AZURE_CONTAINER) {
                return pathParts.slice(2).join('/');
            }
        }
    } catch (e) {
        console.error('Error extracting blob path:', e);
    }

    return null;
};

/**
 * Extract all image URLs from HTML content
 */
export const extractImageUrlsFromContent = (htmlContent) => {
    if (!htmlContent) return [];

    const imgRegex = /<img[^>]+src="([^">]+)"/g;
    const urls = [];
    let match;

    while ((match = imgRegex.exec(htmlContent)) !== null) {
        urls.push(match[1]);
    }

    return urls;
};
