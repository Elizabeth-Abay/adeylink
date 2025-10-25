import React, { useState, useRef } from 'react'
import { X, Upload, Video, Image as ImageIcon } from 'lucide-react'
import { projectId } from '../utils/supabase/info'
import { useAuth } from './AuthContext'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Card, CardContent } from './ui/card'
import { toast } from 'sonner'

interface AddProductProps {
  onClose: () => void
  onSuccess: () => void
}

const categories = [
  { id: 'flowers', name: 'Flowers' },
  { id: 'food-catering', name: 'Food & Catering' },
  { id: 'handcrafts', name: 'Handcrafts' },
  { id: 'jewelry', name: 'Jewelry' },
  { id: 'beauty', name: 'Beauty & Cosmetics' },
  { id: 'fashion', name: 'Fashion & Accessories' }
]

export function AddProduct({ onClose, onSuccess }: AddProductProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    imageUrl: '',
    videoUrl: '',
    available: true
  })
  const [loading, setLoading] = useState(false)
  const [uploadingFiles, setUploadingFiles] = useState(false)
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null)
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([])
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const { accessToken } = useAuth()

  // Handle image file selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const imageFiles = files.filter((file): file is File => file instanceof File && file.type.startsWith('image/'))
    
    if (imageFiles.length > 0) {
      setSelectedImages(prev => [...prev, ...imageFiles])
      
      // Create preview URLs
      const newPreviewUrls = imageFiles.map(file => URL.createObjectURL(file))
      setImagePreviewUrls(prev => [...prev, ...newPreviewUrls])
    }
  }

  // Handle video file selection
  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file instanceof File && file.type.startsWith('video/')) {
      setSelectedVideo(file)
      setVideoPreviewUrl(URL.createObjectURL(file))
    }
  }

  // Remove image
  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index))
    setImagePreviewUrls(prev => {
      URL.revokeObjectURL(prev[index])
      return prev.filter((_, i) => i !== index)
    })
  }

  // Remove video
  const removeVideo = () => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl)
    }
    setSelectedVideo(null)
    setVideoPreviewUrl(null)
  }

  // Convert files to base64 for upload
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title || !formData.description || !formData.price || !formData.category) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    setUploadingFiles(true)
    
    try {
      // Convert uploaded files to base64
      const imageUrls: string[] = []
      let videoUrl = ''
      
      // Process images
      for (const imageFile of selectedImages) {
        try {
          const base64 = await fileToBase64(imageFile)
          imageUrls.push(base64)
        } catch (error) {
          console.error('Error converting image to base64:', error)
        }
      }
      
      // Process video
      if (selectedVideo) {
        try {
          videoUrl = await fileToBase64(selectedVideo)
        } catch (error) {
          console.error('Error converting video to base64:', error)
        }
      }
      
      // Include manual URLs if provided
      const allImageUrls = [...imageUrls, ...(formData.imageUrl ? [formData.imageUrl] : [])]
      const allVideoUrls = [...(videoUrl ? [videoUrl] : []), ...(formData.videoUrl ? [formData.videoUrl] : [])]

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-75c53d23/products`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            price: parseFloat(formData.price),
            category: formData.category,
            images: allImageUrls,
            videos: allVideoUrls,
            available: formData.available
          })
        }
      )

      if (response.ok) {
        toast.success('Product added successfully!')
        onSuccess()
        onClose()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to add product')
      }
    } catch (error) {
      console.error('Add product error:', error)
      toast.error('Failed to add product')
    } finally {
      setLoading(false)
      setUploadingFiles(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <Card className="max-w-lg w-full my-8">
        <CardContent className="p-0">
          {/* Header */}
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="text-2xl">Add New Product</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-accent rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Product Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Rose Bouquet"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your product..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  required
                />
              </div>

              <div>
                <Label htmlFor="price">Price ($) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="29.99"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>

              {/* Image Upload */}
              <div>
                <Label>Product Images</Label>
                <div className="space-y-3">
                  {/* Upload Button */}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => imageInputRef.current?.click()}
                    className="w-full"
                  >
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Upload Images (JPG, PNG, PDF)
                  </Button>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    multiple
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                  
                  {/* Image Previews */}
                  {imagePreviewUrls.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {imagePreviewUrls.map((url, index) => (
                        <div key={index} className="relative">
                          <img
                            src={url}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded border"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Manual URL Input */}
                  <div>
                    <Label htmlFor="imageUrl">Or add image URL (optional)</Label>
                    <Input
                      id="imageUrl"
                      type="url"
                      placeholder="https://example.com/product.jpg"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Video Upload */}
              <div>
                <Label>Product Video</Label>
                <div className="space-y-3">
                  {/* Upload Button */}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => videoInputRef.current?.click()}
                    className="w-full"
                  >
                    <Video className="w-4 h-4 mr-2" />
                    Upload Video (MP4, MOV, AVI)
                  </Button>
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleVideoSelect}
                    className="hidden"
                  />
                  
                  {/* Video Preview */}
                  {videoPreviewUrl && (
                    <div className="relative">
                      <video
                        src={videoPreviewUrl}
                        controls
                        className="w-full h-32 object-cover rounded border"
                      />
                      <button
                        type="button"
                        onClick={removeVideo}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    </div>
                  )}
                  
                  {/* Manual URL Input */}
                  <div>
                    <Label htmlFor="videoUrl">Or add video URL (optional)</Label>
                    <Input
                      id="videoUrl"
                      type="url"
                      placeholder="https://example.com/product.mp4"
                      value={formData.videoUrl}
                      onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="available"
                  checked={formData.available}
                  onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                  className="w-4 h-4"
                />
                <Label htmlFor="available" className="cursor-pointer">
                  Available for purchase
                </Label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading || uploadingFiles}
                className="flex-1"
              >
                {loading || uploadingFiles ? 'Adding...' : 'Add Product'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
