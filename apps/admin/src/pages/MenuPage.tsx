import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { formatINR, menuApi } from '../lib/api'
import { useToast } from '../context/ToastContext'
import ModalDialog from '../components/ModalDialog'
import ImagePickerModal from '../components/ImagePickerModal'
import type { CategoryWithItemsResponse, MenuItemResponse } from '../types/api'

interface CategoryFormState {
  name: string
  description: string
  image_url: string
  sort_order: number
  is_active: boolean
}

interface ItemFormState {
  category_id: string
  name: string
  description: string
  price: string
  image_url: string
  is_available: boolean
  is_bestseller: boolean
  is_spicy: boolean
  is_veg: boolean
  sort_order: number
}

const EMPTY_CATEGORY: CategoryFormState = {
  name: '',
  description: '',
  image_url: '',
  sort_order: 0,
  is_active: true,
}

const EMPTY_ITEM: ItemFormState = {
  category_id: '',
  name: '',
  description: '',
  price: '',
  image_url: '',
  is_available: true,
  is_bestseller: false,
  is_spicy: false,
  is_veg: true,
  sort_order: 0,
}

export default function MenuPage() {
  const { push } = useToast()
  const [categories, setCategories] = useState<CategoryWithItemsResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategoryId, setSelectedCategoryId] = useState('all')
  const [search, setSearch] = useState('')
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const [categoryModal, setCategoryModal] = useState<{
    open: boolean
    editing: CategoryWithItemsResponse | null
    form: CategoryFormState
  }>({ open: false, editing: null, form: EMPTY_CATEGORY })

  const [itemModal, setItemModal] = useState<{
    open: boolean
    editing: MenuItemResponse | null
    form: ItemFormState
  }>({ open: false, editing: null, form: EMPTY_ITEM })

  const [saving, setSaving] = useState(false)
  const [pickerTarget, setPickerTarget] = useState<'category' | 'item' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'category' | 'item'
    id: string
    name: string
  } | null>(null)

  const fetchMenu = useCallback(async () => {
    setLoading(true)
    try {
      const data = await menuApi.getAdminMenu()
      setCategories(data || [])
    } catch (err) {
      push({ title: 'Failed to load menu', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setLoading(false)
    }
  }, [push])

  useEffect(() => {
    void fetchMenu()
  }, [fetchMenu])

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase()
    return categories
      .filter((c) => selectedCategoryId === 'all' || c.id === selectedCategoryId)
      .map((c) => {
        const items = (c.items || []).filter((it) => {
          if (!q) return true
          return `${it.name} ${it.description || ''} ${c.name}`.toLowerCase().includes(q)
        })
        return { ...c, items }
      })
  }, [categories, selectedCategoryId, search])

  const handleToggleItem = async (item: MenuItemResponse) => {
    setTogglingId(item.id)
    try {
      const updated = await menuApi.toggleItem(item.id)
      setCategories((prev) =>
        prev.map((cat) => ({
          ...cat,
          items: cat.items.map((it) => (it.id === item.id ? updated : it)),
        }))
      )
      push({
        title: updated.is_available ? 'Item Available' : 'Item Unavailable',
        message: updated.name,
        tone: 'success',
      })
    } catch (err) {
      push({ title: 'Toggle Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setTogglingId(null)
    }
  }

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const f = categoryModal.form
    const payload = {
      name: f.name.trim(),
      description: f.description.trim() || null,
      image_url: f.image_url.trim() || null,
      sort_order: Number(f.sort_order) || 0,
      is_active: Boolean(f.is_active),
    }
    try {
      if (categoryModal.editing) {
        await menuApi.updateCategory(categoryModal.editing.id, payload)
        push({ title: 'Category Updated', message: payload.name, tone: 'success' })
      } else {
        await menuApi.createCategory(payload)
        push({ title: 'Category Created', message: payload.name, tone: 'success' })
      }
      setCategoryModal({ open: false, editing: null, form: EMPTY_CATEGORY })
      void fetchMenu()
    } catch (err) {
      push({ title: 'Save Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const saveItem = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const f = itemModal.form
    const payload = {
      category_id: f.category_id,
      name: f.name.trim(),
      description: f.description.trim() || null,
      price: Number(f.price),
      image_url: f.image_url.trim() || null,
      is_available: Boolean(f.is_available),
      is_bestseller: Boolean(f.is_bestseller),
      is_spicy: Boolean(f.is_spicy),
      is_veg: Boolean(f.is_veg),
      sort_order: Number(f.sort_order) || 0,
    }
    try {
      if (itemModal.editing) {
        await menuApi.updateItem(itemModal.editing.id, payload)
        push({ title: 'Item Updated', message: payload.name, tone: 'success' })
      } else {
        await menuApi.createItem(payload)
        push({ title: 'Item Created', message: payload.name, tone: 'success' })
      }
      setItemModal({ open: false, editing: null, form: EMPTY_ITEM })
      void fetchMenu()
    } catch (err) {
      push({ title: 'Save Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const executeDelete = async () => {
    if (!confirmDelete) return
    setSaving(true)
    try {
      if (confirmDelete.kind === 'category') {
        await menuApi.deleteCategory(confirmDelete.id)
      } else {
        await menuApi.deleteItem(confirmDelete.id)
      }
      push({ title: 'Deleted', message: confirmDelete.name, tone: 'success' })
      setConfirmDelete(null)
      void fetchMenu()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error'
      push({
        title: 'Delete Failed',
        message: `${msg} (Tip: if this dish is linked to past orders, mark it unavailable instead.)`,
        tone: 'error',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section aria-label="Menu management">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 font-brand text-[clamp(28px,3.5vw,42px)] leading-none tracking-[-0.03em] text-ink uppercase">
            MENU &amp; CATEGORIES
          </h1>
          <p className="m-0 mt-1.5 font-mono text-[12px] text-muted">
            Includes inactive categories &amp; unavailable items · Changes apply immediately in PostgreSQL
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryModal({ open: true, editing: null, form: EMPTY_CATEGORY })}
            className="h-10 cursor-pointer rounded-full border-[1.5px] border-ink bg-paper px-4 font-body text-[13px] font-semibold tracking-[0.04em] text-ink uppercase hover:bg-ink hover:text-cream"
          >
            + New Category
          </button>
          <button
            type="button"
            disabled={categories.length === 0}
            onClick={() =>
              setItemModal({
                open: true,
                editing: null,
                form: {
                  ...EMPTY_ITEM,
                  category_id: selectedCategoryId !== 'all' ? selectedCategoryId : categories[0]?.id || '',
                },
              })
            }
            className="h-10 cursor-pointer rounded-full border-0 bg-nb-red px-5 font-body text-[13px] font-semibold tracking-[0.04em] text-cream uppercase hover:bg-ink disabled:opacity-45"
          >
            + New Menu Item
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategoryId('all')}
            className={`cursor-pointer rounded-full border-[1.5px] px-4 py-1.5 font-body text-[13px] font-semibold uppercase ${
              selectedCategoryId === 'all' ? 'border-ink bg-ink text-cream' : 'border-black/15 bg-paper text-ink'
            }`}
          >
            All Categories ({categories.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategoryId(c.id)}
              className={`cursor-pointer rounded-full border-[1.5px] px-4 py-1.5 font-body text-[13px] font-semibold uppercase ${
                selectedCategoryId === c.id ? 'border-ink bg-ink text-cream' : 'border-black/15 bg-paper text-ink'
              }`}
            >
              {c.name} {!c.is_active ? '(Hidden)' : ''}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter menu items..."
          aria-label="Filter menu items"
          className="h-10 w-[240px] max-w-full rounded-full border-[1.5px] border-black/15 bg-paper px-4 font-mono text-[12px] text-ink outline-none focus:border-ink"
        />
      </div>

      {loading ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center font-mono text-[13px] text-muted">
          Loading menu...
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {filteredCategories.map((cat) => (
            <div key={cat.id} className="overflow-hidden rounded-2xl border-[1.5px] border-black/15 bg-paper">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-card/70 px-5 py-3.5">
                <div className="flex items-center gap-3">
                  {cat.image_url && (
                    <img src={cat.image_url} alt={cat.name} className="h-11 w-11 rounded-xl border border-black/10 object-cover" />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="m-0 font-brand text-[22px] leading-none text-ink uppercase">
                        {cat.name}
                      </h2>
                      <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${cat.is_active ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'}`}>
                        {cat.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <span className="font-mono text-[11px] text-muted">Sort #{cat.sort_order}</span>
                    </div>
                    {cat.description && (
                      <p className="m-0 mt-0.5 font-body text-[13px] text-muted">{cat.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setItemModal({
                        open: true,
                        editing: null,
                        form: { ...EMPTY_ITEM, category_id: cat.id },
                      })
                    }
                    className="cursor-pointer rounded-full border border-black/20 bg-paper px-3 py-1 font-mono text-[11px] font-bold text-ink hover:border-ink"
                  >
                    + Add Item
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCategoryModal({
                        open: true,
                        editing: cat,
                        form: {
                          name: cat.name,
                          description: cat.description || '',
                          image_url: cat.image_url || '',
                          sort_order: cat.sort_order ?? 0,
                          is_active: cat.is_active,
                        },
                      })
                    }
                    className="cursor-pointer rounded-full border border-black/20 bg-paper px-3 py-1 font-mono text-[11px] font-bold text-ink hover:border-ink"
                  >
                    Edit Category
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete({ kind: 'category', id: cat.id, name: cat.name })}
                    className="cursor-pointer rounded-full border border-nb-red/40 bg-red-50 px-3 py-1 font-mono text-[11px] font-bold text-nb-red hover:bg-nb-red hover:text-cream"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {cat.items.length === 0 ? (
                <p className="m-0 px-5 py-6 font-mono text-[12px] text-muted">
                  No items in this category{search ? ' matching your filter' : ''}.
                </p>
              ) : (
                <div className="divide-y divide-black/10">
                  {cat.items.map((item) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="h-14 w-14 shrink-0 rounded-xl border border-black/10 bg-card object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-dashed border-black/20 bg-cream font-mono text-[10px] text-muted">
                            NO IMG
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-block h-2.5 w-2.5 rounded-full border ${
                                item.is_veg ? 'border-emerald-700 bg-emerald-600' : 'border-nb-red bg-nb-red'
                              }`}
                              title={item.is_veg ? 'Veg' : 'Non-Veg'}
                            />
                            <p className="m-0 font-body text-[16px] font-bold text-ink uppercase">
                              {item.name}
                            </p>
                            <span className="font-mono text-[13px] font-bold text-nb-red">
                              {formatINR(item.price)}
                            </span>
                            {item.is_bestseller && (
                              <span className="rounded-full bg-mustard/60 px-2 py-0.5 font-mono text-[10px] font-bold text-ink uppercase">
                                ★ Bestseller
                              </span>
                            )}
                            {item.is_spicy && (
                              <span className="rounded-full bg-red-100 px-2 py-0.5 font-mono text-[10px] font-bold text-nb-red uppercase">
                                Spicy
                              </span>
                            )}
                            {!item.is_available && (
                              <span className="rounded-full bg-slate-200 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700 uppercase">
                                Unavailable
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="m-0 mt-0.5 truncate font-body text-[13px] text-muted">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={togglingId === item.id}
                          onClick={() => void handleToggleItem(item)}
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase transition-colors ${
                            item.is_available
                              ? 'border-emerald-700/40 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                              : 'border-black/20 bg-card text-muted hover:bg-ink hover:text-cream'
                          }`}
                        >
                          {togglingId === item.id ? '...' : item.is_available ? 'Available ✓' : 'Paused ✕'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setItemModal({
                              open: true,
                              editing: item,
                              form: {
                                category_id: item.category_id,
                                name: item.name,
                                description: item.description || '',
                                price: String(item.price),
                                image_url: item.image_url || '',
                                is_available: item.is_available,
                                is_bestseller: item.is_bestseller,
                                is_spicy: item.is_spicy,
                                is_veg: item.is_veg,
                                sort_order: item.sort_order ?? 0,
                              },
                            })
                          }
                          className="cursor-pointer rounded-full border border-black/20 bg-cream px-3 py-1.5 font-mono text-[11px] font-bold text-ink hover:border-ink"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete({ kind: 'item', id: item.id, name: item.name })}
                          className="cursor-pointer rounded-full border border-nb-red/40 bg-red-50 px-3 py-1.5 font-mono text-[11px] font-bold text-nb-red hover:bg-nb-red hover:text-cream"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ModalDialog
        open={categoryModal.open}
        onClose={() => setCategoryModal({ open: false, editing: null, form: EMPTY_CATEGORY })}
        title={categoryModal.editing ? 'Edit Category' : 'Create Category'}
        maxWidth="max-w-[540px]"
      >
        <form onSubmit={saveCategory} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Name *</span>
            <input
              type="text"
              required
              value={categoryModal.form.name}
              onChange={(e) => setCategoryModal((s) => ({ ...s, form: { ...s.form, name: e.target.value } }))}
              className="h-11 rounded-xl border border-black/20 bg-white px-3 font-body text-[15px] text-ink"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Description</span>
            <textarea
              rows={2}
              value={categoryModal.form.description}
              onChange={(e) => setCategoryModal((s) => ({ ...s, form: { ...s.form, description: e.target.value } }))}
              className="rounded-xl border border-black/20 bg-white p-3 font-body text-[14px] text-ink"
            />
          </label>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Image URL</span>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="/uploads/..."
                value={categoryModal.form.image_url}
                onChange={(e) => setCategoryModal((s) => ({ ...s, form: { ...s.form, image_url: e.target.value } }))}
                className="h-11 min-w-0 flex-1 rounded-xl border border-black/20 bg-white px-3 font-mono text-[12px] text-ink"
              />
              <button
                type="button"
                onClick={() => setPickerTarget('category')}
                className="shrink-0 cursor-pointer rounded-xl border border-ink bg-card px-3 font-mono text-[11px] font-bold text-ink uppercase hover:bg-ink hover:text-cream"
              >
                Pick / Upload
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Sort Order</span>
              <input
                type="number"
                value={categoryModal.form.sort_order}
                onChange={(e) => setCategoryModal((s) => ({ ...s, form: { ...s.form, sort_order: Number(e.target.value) } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[13px] text-ink"
              />
            </label>
            <label className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                checked={categoryModal.form.is_active}
                onChange={(e) => setCategoryModal((s) => ({ ...s, form: { ...s.form, is_active: e.target.checked } }))}
                className="h-4 w-4 accent-nb-red"
              />
              <span className="font-body text-[14px] font-semibold text-ink uppercase">Active</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCategoryModal({ open: false, editing: null, form: EMPTY_CATEGORY })}
              className="cursor-pointer rounded-full border border-black/20 bg-transparent px-4 py-2 font-body text-[14px] font-semibold text-ink uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-full border-0 bg-nb-red px-5 py-2 font-body text-[14px] font-semibold text-cream uppercase hover:bg-ink disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={itemModal.open}
        onClose={() => setItemModal({ open: false, editing: null, form: EMPTY_ITEM })}
        title={itemModal.editing ? 'Edit Menu Item' : 'Create Menu Item'}
        maxWidth="max-w-[620px]"
      >
        <form onSubmit={saveItem} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Category *</span>
              <select
                required
                value={itemModal.form.category_id}
                onChange={(e) => setItemModal((s) => ({ ...s, form: { ...s.form, category_id: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-body text-[15px] text-ink"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Name *</span>
              <input
                type="text"
                required
                value={itemModal.form.name}
                onChange={(e) => setItemModal((s) => ({ ...s, form: { ...s.form, name: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-body text-[15px] text-ink"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Description</span>
            <textarea
              rows={2}
              value={itemModal.form.description}
              onChange={(e) => setItemModal((s) => ({ ...s, form: { ...s.form, description: e.target.value } }))}
              className="rounded-xl border border-black/20 bg-white p-3 font-body text-[14px] text-ink"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Price (₹) *</span>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={itemModal.form.price}
                onChange={(e) => setItemModal((s) => ({ ...s, form: { ...s.form, price: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[14px] text-ink"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Sort Order</span>
              <input
                type="number"
                value={itemModal.form.sort_order}
                onChange={(e) => setItemModal((s) => ({ ...s, form: { ...s.form, sort_order: Number(e.target.value) } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[14px] text-ink"
              />
            </label>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Image URL</span>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="/uploads/..."
                value={itemModal.form.image_url}
                onChange={(e) => setItemModal((s) => ({ ...s, form: { ...s.form, image_url: e.target.value } }))}
                className="h-11 min-w-0 flex-1 rounded-xl border border-black/20 bg-white px-3 font-mono text-[12px] text-ink"
              />
              <button
                type="button"
                onClick={() => setPickerTarget('item')}
                className="shrink-0 cursor-pointer rounded-xl border border-ink bg-card px-3 font-mono text-[11px] font-bold text-ink uppercase hover:bg-ink hover:text-cream"
              >
                Pick / Upload
              </button>
            </div>
            {itemModal.form.image_url && (
              <img
                src={itemModal.form.image_url}
                alt="Preview"
                className="mt-2 h-24 w-24 rounded-xl border border-black/10 bg-card object-cover"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-card/70 p-3 sm:grid-cols-4">
            {(
              [
                ['is_available', 'Available'],
                ['is_veg', 'Veg'],
                ['is_bestseller', 'Bestseller'],
                ['is_spicy', 'Spicy'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={itemModal.form[key]}
                  onChange={(e) => setItemModal((s) => ({ ...s, form: { ...s.form, [key]: e.target.checked } }))}
                  className="h-4 w-4 accent-nb-red"
                />
                <span className="font-body text-[14px] font-semibold text-ink uppercase">{label}</span>
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setItemModal({ open: false, editing: null, form: EMPTY_ITEM })}
              className="cursor-pointer rounded-full border border-black/20 bg-transparent px-4 py-2 font-body text-[14px] font-semibold text-ink uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-full border-0 bg-nb-red px-5 py-2 font-body text-[14px] font-semibold text-cream uppercase hover:bg-ink disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Item'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ImagePickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        currentUrl={pickerTarget === 'category' ? categoryModal.form.image_url : itemModal.form.image_url}
        onSelect={(url) => {
          if (pickerTarget === 'category') {
            setCategoryModal((s) => ({ ...s, form: { ...s.form, image_url: url } }))
          } else if (pickerTarget === 'item') {
            setItemModal((s) => ({ ...s, form: { ...s.form, image_url: url } }))
          }
        }}
      />

      <ModalDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title={`Delete ${confirmDelete?.kind === 'category' ? 'Category' : 'Menu Item'}?`}
        subtitle={confirmDelete?.name}
        maxWidth="max-w-[440px]"
      >
        <p className="m-0 font-body text-[15px] text-muted">
          {confirmDelete?.kind === 'category'
            ? 'Deleting a category also deletes its items. Items referenced by existing orders cannot be deleted.'
            : 'Items referenced by existing orders cannot be deleted — pause availability instead.'}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setConfirmDelete(null)}
            className="cursor-pointer rounded-full border border-black/20 bg-paper px-4 py-2 font-body text-[14px] font-semibold text-ink uppercase"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void executeDelete()}
            className="cursor-pointer rounded-full border-0 bg-nb-red px-5 py-2 font-body text-[14px] font-semibold text-cream uppercase hover:bg-ink disabled:opacity-50"
          >
            {saving ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </ModalDialog>
    </section>
  )
}
