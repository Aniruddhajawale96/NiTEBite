import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { formatBytes, formatDateTime, imagesApi, menuApi } from '../lib/api'
import { useToast } from '../context/ToastContext'
import ModalDialog from '../components/ModalDialog'
import type { CategoryWithItemsResponse, UploadedImage } from '../types/api'

interface UsageRef {
  type: 'Category' | 'Item'
  name: string
}

export default function ImagesPage() {
  const { push } = useToast()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [images, setImages] = useState<UploadedImage[]>([])
  const [categories, setCategories] = useState<CategoryWithItemsResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const [assignTargetImage, setAssignTargetImage] = useState<UploadedImage | null>(null)
  const [selectedItemId, setSelectedItemId] = useState('')
  const [assigning, setAssigning] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<UploadedImage | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [imgs, menu] = await Promise.all([imagesApi.list(), menuApi.getAdminMenu()])
      setImages(imgs || [])
      setCategories(menu || [])
    } catch (err) {
      push({ title: 'Failed to load images', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setLoading(false)
    }
  }, [push])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  const allItems = useMemo(
    () =>
      categories.flatMap((c) =>
        (c.items || []).map((it) => ({ ...it, categoryName: c.name }))
      ),
    [categories]
  )

  const usageMap = useMemo(() => {
    const map = new Map<string, UsageRef[]>()
    for (const cat of categories) {
      if (cat.image_url) {
        const list = map.get(cat.image_url) || []
        list.push({ type: 'Category', name: cat.name })
        map.set(cat.image_url, list)
      }
      for (const item of cat.items || []) {
        if (item.image_url) {
          const list = map.get(item.image_url) || []
          list.push({ type: 'Item', name: item.name })
          map.set(item.image_url, list)
        }
      }
    }
    return map
  }, [categories])

  const itemsMissingImages = useMemo(
    () => allItems.filter((it) => !it.image_url),
    [allItems]
  )

  const handleUploadFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    setUploading(true)
    let ok = 0
    for (const file of files) {
      try {
        await imagesApi.upload(file)
        ok += 1
      } catch (err) {
        push({
          title: `Failed: ${file.name}`,
          message: err instanceof Error ? err.message : 'Upload failed',
          tone: 'error',
        })
      }
    }
    if (ok > 0) {
      push({ title: 'Upload Complete', message: `${ok} image${ok > 1 ? 's' : ''} uploaded.`, tone: 'success' })
      await loadAll()
    }
    setUploading(false)
  }

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      push({ title: 'URL Copied', message: url, tone: 'success' })
    } catch {
      push({ title: 'Copy URL', message: url, tone: 'info' })
    }
  }

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!assignTargetImage || !selectedItemId) return
    setAssigning(true)
    try {
      const updated = await menuApi.updateItem(selectedItemId, { image_url: assignTargetImage.url })
      push({ title: 'Image Assigned', message: `${updated.name} updated.`, tone: 'success' })
      setAssignTargetImage(null)
      setSelectedItemId('')
      await loadAll()
    } catch (err) {
      push({ title: 'Assignment Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setAssigning(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await imagesApi.remove(deleteTarget.filename)
      push({ title: 'Image Deleted', message: deleteTarget.filename, tone: 'success' })
      setDeleteTarget(null)
      await loadAll()
    } catch (err) {
      push({ title: 'Delete Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section aria-label="Images manager">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 font-brand text-[clamp(28px,3.5vw,42px)] leading-none tracking-[-0.03em] text-ink uppercase">
            IMAGES LIBRARY
          </h1>
          <p className="m-0 mt-1.5 font-mono text-[12px] text-muted">
            Upload food photos, inspect menu usage, and assign directly to menu items ({itemsMissingImages.length} items missing images)
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          className="h-10 cursor-pointer rounded-full border-[1.5px] border-ink bg-paper px-4 font-body text-[13px] font-semibold tracking-[0.04em] text-ink uppercase hover:bg-ink hover:text-cream"
        >
          Refresh
        </button>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragActive(false)
          void handleUploadFiles(e.dataTransfer.files)
        }}
        className={`mb-6 flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
          dragActive ? 'border-nb-red bg-nb-red/5' : 'border-black/25 bg-paper'
        }`}
      >
        <p className="m-0 font-brand text-[22px] text-ink uppercase">
          {uploading ? 'Uploading Images...' : 'Drag & Drop Menu Images Here'}
        </p>
        <p className="m-0 font-mono text-[12px] text-muted">
          Supports PNG, JPG, JPEG, WEBP, GIF up to 5 MB each · Served at <code className="text-ink">/uploads/...</code>
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.webp,.gif,image/*"
          className="hidden"
          onChange={(e) => {
            void handleUploadFiles(e.target.files)
            e.target.value = ''
          }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer rounded-full border-0 bg-nb-red px-6 py-2.5 font-body text-[14px] font-semibold tracking-[0.04em] text-cream uppercase hover:bg-ink disabled:opacity-50"
        >
          {uploading ? 'Uploading...' : 'Select Image Files'}
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center font-mono text-[13px] text-muted">
          Loading uploaded images...
        </div>
      ) : images.length === 0 ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center">
          <p className="m-0 font-brand text-[24px] text-ink uppercase">No Uploaded Images Yet</p>
          <p className="m-0 mt-1 font-mono text-[12px] text-muted">
            Upload images above to assign them to your Maggi bowls, fries, and categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {images.map((img) => {
            const usedBy = usageMap.get(img.url) || []
            return (
              <article
                key={img.filename}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border-[1.5px] border-black/15 bg-paper"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-card">
                    <img src={img.url} alt={img.filename} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  <div className="p-3.5">
                    <p className="m-0 truncate font-mono text-[12px] font-bold text-ink" title={img.filename}>
                      {img.filename}
                    </p>
                    <p className="m-0 mt-0.5 font-mono text-[11px] text-muted">
                      {formatBytes(img.size)} · {formatDateTime(img.created_at)}
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {usedBy.length > 0 ? (
                        usedBy.map((u, idx) => (
                          <span
                            key={`${u.type}-${u.name}-${idx}`}
                            className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-900"
                          >
                            {u.type}: {u.name}
                          </span>
                        ))
                      ) : (
                        <span className="rounded-full bg-card px-2 py-0.5 font-mono text-[10px] text-muted">
                          Unused
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 border-t border-black/10 p-3">
                  <button
                    type="button"
                    onClick={() => void handleCopyUrl(img.url)}
                    className="flex-1 cursor-pointer rounded-full border border-black/20 bg-cream px-2.5 py-1.5 font-mono text-[11px] font-bold text-ink hover:border-ink"
                  >
                    Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAssignTargetImage(img)
                      setSelectedItemId(itemsMissingImages[0]?.id || allItems[0]?.id || '')
                    }}
                    className="flex-1 cursor-pointer rounded-full border-0 bg-ink px-2.5 py-1.5 font-mono text-[11px] font-bold text-cream hover:bg-nb-red"
                  >
                    Assign
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(img)}
                    className="cursor-pointer rounded-full border border-nb-red/40 bg-red-50 px-2.5 py-1.5 font-mono text-[11px] font-bold text-nb-red hover:bg-nb-red hover:text-cream"
                  >
                    Delete
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <ModalDialog
        open={Boolean(assignTargetImage)}
        onClose={() => setAssignTargetImage(null)}
        title="Assign Image to Menu Item"
        subtitle={assignTargetImage?.url}
        maxWidth="max-w-[500px]"
      >
        <form onSubmit={handleAssignSubmit} className="flex flex-col gap-4">
          {assignTargetImage && (
            <img
              src={assignTargetImage.url}
              alt={assignTargetImage.filename}
              className="h-40 w-full rounded-xl border border-black/10 bg-card object-contain"
            />
          )}
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Select Menu Item</span>
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              required
              className="h-11 rounded-xl border border-black/20 bg-white px-3 font-body text-[15px] text-ink"
            >
              <option value="">Choose item...</option>
              {allItems.map((it) => (
                <option key={it.id} value={it.id}>
                  [{it.categoryName}] {it.name} {!it.image_url ? '(missing image)' : ''}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignTargetImage(null)}
              className="cursor-pointer rounded-full border border-black/20 bg-transparent px-4 py-2 font-body text-[14px] font-semibold text-ink uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={assigning || !selectedItemId}
              className="cursor-pointer rounded-full border-0 bg-nb-red px-5 py-2 font-body text-[14px] font-semibold text-cream uppercase hover:bg-ink disabled:opacity-50"
            >
              {assigning ? 'Saving...' : 'Assign Image'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Uploaded Image?"
        subtitle={deleteTarget?.filename}
        maxWidth="max-w-[440px]"
      >
        <p className="m-0 font-body text-[15px] text-muted">
          This permanently deletes <code className="text-ink">{deleteTarget?.filename}</code> from the server. Any menu items pointing to this URL will lose their image.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setDeleteTarget(null)}
            className="cursor-pointer rounded-full border border-black/20 bg-paper px-4 py-2 font-body text-[14px] font-semibold text-ink uppercase"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleConfirmDelete()}
            className="cursor-pointer rounded-full border-0 bg-nb-red px-5 py-2 font-body text-[14px] font-semibold text-cream uppercase hover:bg-ink disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </ModalDialog>
    </section>
  )
}
