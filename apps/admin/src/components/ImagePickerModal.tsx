import { useCallback, useEffect, useRef, useState } from 'react'
import ModalDialog from './ModalDialog'
import { formatBytes, imagesApi } from '../lib/api'
import { useToast } from '../context/ToastContext'
import type { UploadedImage } from '../types/api'

interface ImagePickerModalProps {
  open: boolean
  onClose: () => void
  onSelect: (url: string) => void
  currentUrl?: string
}

export default function ImagePickerModal({ open, onClose, onSelect, currentUrl }: ImagePickerModalProps) {
  const { push } = useToast()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [images, setImages] = useState<UploadedImage[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  const loadImages = useCallback(async () => {
    setLoading(true)
    try {
      const list = await imagesApi.list()
      setImages(list || [])
    } catch (err) {
      push({ title: 'Failed to load images', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setLoading(false)
    }
  }, [push])

  useEffect(() => {
    if (open) void loadImages()
  }, [open, loadImages])

  const handleUpload = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      const uploaded = await imagesApi.upload(file)
      push({ title: 'Image Uploaded', message: uploaded.filename, tone: 'success' })
      onSelect(uploaded.url)
      onClose()
    } catch (err) {
      push({ title: 'Upload Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setUploading(false)
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Choose or Upload Image"
      subtitle="PNG, JPG, JPEG, WEBP, or GIF · max 5 MB"
      maxWidth="max-w-[760px]"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-black/25 bg-paper p-4">
        <div>
          <p className="m-0 font-body text-[15px] font-bold text-ink uppercase">
            Upload a new image
          </p>
          <p className="m-0 font-mono text-[11px] text-muted">
            Immediately assigns the uploaded image URL to this item/category.
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.gif,image/*"
            className="hidden"
            onChange={(e) => void handleUpload(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer rounded-full border-0 bg-nb-red px-5 py-2 font-body text-[14px] font-semibold tracking-[0.04em] text-cream uppercase hover:bg-ink disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : '+ Upload & Select'}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="py-8 text-center font-mono text-[12px] text-muted">Loading uploaded images...</p>
      ) : images.length === 0 ? (
        <p className="py-8 text-center font-mono text-[12px] text-muted">
          No local uploads yet. Upload an image above to get started.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img) => {
            const isSelected = currentUrl === img.url
            return (
              <button
                key={img.filename}
                type="button"
                onClick={() => {
                  onSelect(img.url)
                  onClose()
                }}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 bg-paper p-2 text-left transition-transform hover:-translate-y-0.5 ${
                  isSelected ? 'border-nb-red ring-2 ring-nb-red/30' : 'border-black/15 hover:border-ink'
                }`}
              >
                <div className="aspect-square w-full overflow-hidden rounded-xl bg-card">
                  <img src={img.url} alt={img.filename} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <span className="mt-2 truncate font-mono text-[10px] text-ink">{img.filename}</span>
                <span className="font-mono text-[10px] text-muted">{formatBytes(img.size)}</span>
              </button>
            )
          })}
        </div>
      )}
    </ModalDialog>
  )
}
