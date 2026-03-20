import { useState } from 'react'
import api from '@/lib/api'

export interface UploadResult {
  url: string
  publicId: string
  width: number
  height: number
}

export function useImageUpload() {
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const uploadImage = async (file: File): Promise<UploadResult> => {
    setIsUploading(true)
    setProgress(0)

    try {
      const formData = new FormData()
      formData.append('image', file)

      const response = await api.post('/api/v1/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) {
            setProgress(Math.round((e.loaded / e.total) * 100))
          }
        },
      })

      return response.data.data as UploadResult
    } finally {
      setIsUploading(false)
      setProgress(0)
    }
  }

  return { uploadImage, isUploading, progress }
}
