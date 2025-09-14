// Cloudinary configuration and upload utilities
import { Cloudinary } from '@cloudinary/url-gen';

// Cloudinary configuration
const cloudinaryConfig = {
  cloudName: 'MESHUALEKIAmuluwengel',
  apiKey: '813921173762168',
  apiSecret: 'lNC4AGSDCaeTtZeiXP1kRIBem4Q',
  uploadPreset: 'ml_default' // Using default unsigned preset
};

// Initialize Cloudinary instance
export const cld = new Cloudinary({
  cloud: {
    cloudName: cloudinaryConfig.cloudName
  }
});

export interface UploadProgress {
  progress: number;
  bytesTransferred: number;
  totalBytes: number;
}

class CloudinaryService {
  private cloudName = cloudinaryConfig.cloudName;
  private uploadPreset = cloudinaryConfig.uploadPreset;
  private apiKey = cloudinaryConfig.apiKey;
  private apiSecret = cloudinaryConfig.apiSecret;

  // Upload file to Cloudinary
  async uploadFile(
    file: File,
    folder: string = 'sunday-school',
    onProgress?: (progress: UploadProgress) => void
  ): Promise<{ url: string; publicId: string; resourceType: string }> {
    console.log('Starting Cloudinary upload:', {
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      folder: folder
    });

    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', this.uploadPreset);
      formData.append('folder', folder);
      
      // Add resource type based on file type
      const resourceType = file.type.startsWith('video/') ? 'video' : 'image';
      console.log('Detected resource type:', resourceType);
      
      // For videos, add video-specific parameters
      if (resourceType === 'video') {
        formData.append('resource_type', 'video');
      }
      
      const xhr = new XMLHttpRequest();
      
      // Track upload progress
      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const progress = (event.loaded / event.total) * 100;
            console.log('Upload progress:', progress + '%');
            onProgress({
              progress,
              bytesTransferred: event.loaded,
              totalBytes: event.total
            });
          }
        });
      }
      
      xhr.addEventListener('load', () => {
        console.log('Upload completed with status:', xhr.status);
        console.log('Response text:', xhr.responseText);
        
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            console.log('Upload successful:', response);
            resolve({
              url: response.secure_url,
              publicId: response.public_id,
              resourceType: response.resource_type
            });
          } catch (error) {
            console.error('Failed to parse upload response:', error);
            console.error('Raw response:', xhr.responseText);
            reject(new Error('Failed to parse upload response'));
          }
        } else {
          console.error('Upload failed with status:', xhr.status, xhr.responseText);
          let errorMessage = `Upload failed with status: ${xhr.status}`;
          try {
            const errorResponse = JSON.parse(xhr.responseText);
            if (errorResponse.error && errorResponse.error.message) {
              errorMessage = errorResponse.error.message;
            }
          } catch (e) {
            // Use default error message
          }
          reject(new Error(errorMessage));
        }
      });
      
      xhr.addEventListener('error', () => {
        console.error('Upload failed due to network error');
        reject(new Error('Upload failed due to network error'));
      });
      
      // Upload to Cloudinary
      const uploadUrl = `https://api.cloudinary.com/v1_1/${this.cloudName}/${resourceType}/upload`;
      console.log('Uploading to:', uploadUrl);
      console.log('Using cloud name:', this.cloudName);
      console.log('Using upload preset:', this.uploadPreset);
      
      xhr.open('POST', uploadUrl);
      xhr.send(formData);
    });
  }

  // Upload memory (photo/video)
  async uploadMemory(
    file: File,
    year: number,
    grade: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<{ url: string; publicId: string; resourceType: string }> {
    const folder = `memories/${year}/${grade.replace(' ', '-').toLowerCase()}`;
    return this.uploadFile(file, folder, onProgress);
  }

  // Upload student photo
  async uploadStudentPhoto(
    file: File,
    studentId: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<{ url: string; publicId: string; resourceType: string }> {
    const folder = `students/photos`;
    return this.uploadFile(file, folder, onProgress);
  }

  // Upload teaching plan resources
  async uploadTeachingResource(
    file: File,
    planId: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<{ url: string; publicId: string; resourceType: string }> {
    const folder = `teaching-plans/${planId}`;
    return this.uploadFile(file, folder, onProgress);
  }

  // Delete file from Cloudinary
  async deleteFile(publicId: string): Promise<void> {
    try {
      console.log('Delete functionality requires server-side implementation for security');
      // For now, we'll just log the deletion request
      // In production, implement server-side deletion endpoint
    } catch (error) {
      console.error('Error deleting file from Cloudinary:', error);
      throw error;
    }
  }

  // Generate optimized URL for display
  getOptimizedUrl(publicId: string, options: {
    width?: number;
    height?: number;
    quality?: string;
    format?: string;
  } = {}): string {
    const { width = 800, height = 600, quality = 'auto', format = 'auto' } = options;
    
    return `https://res.cloudinary.com/${this.cloudName}/image/upload/w_${width},h_${height},c_fill,q_${quality},f_${format}/${publicId}`;
  }

  // Generate video thumbnail
  getVideoThumbnail(publicId: string, options: {
    width?: number;
    height?: number;
    quality?: string;
  } = {}): string {
    const { width = 400, height = 300, quality = 'auto' } = options;
    
    return `https://res.cloudinary.com/${this.cloudName}/video/upload/w_${width},h_${height},c_fill,q_${quality},so_1.0/${publicId}.jpg`;
  }

  // Compress image before upload (client-side)
  compressImage(file: File, maxWidth: number = 1920, quality: number = 0.8): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now()
                });
                resolve(compressedFile);
              } else {
                reject(new Error('Could not compress image'));
              }
            },
            'image/jpeg',
            quality
          );
        } else {
          reject(new Error('Could not get canvas context'));
        }
      };
      
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }
}

export const cloudinaryService = new CloudinaryService();

// Configuration instructions for users
export const CLOUDINARY_SETUP_INSTRUCTIONS = `
To set up Cloudinary:

1. Create a free account at https://cloudinary.com
2. Go to your Dashboard and note your:
   - Cloud Name
   - API Key
   - API Secret
3. Create an upload preset:
   - Go to Settings > Upload
   - Click "Add upload preset"
   - Name it "sunday-school-uploads"
   - Set signing mode to "Unsigned"
   - Configure folder structure and transformations as needed
4. Update the cloudinaryConfig object in this file with your credentials
5. For production, store these values in environment variables

Note: File deletion requires a server-side endpoint due to API secret requirements.
`;