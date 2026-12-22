import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Filter as FilterLucide, Plus } from 'lucide-react';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminSearchField from '@/components/admin/AdminSearchField';
import Modal from '@/components/admin/Modal';
import {
  ADMIN_BTN_PRIMARY_CLASS,
  ADMIN_BTN_SECONDARY_CLASS,
  ADMIN_ICON_BTN_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PAGE_CLASS,
  ADMIN_SELECT_INLINE_CLASS,
} from '@/components/admin/styles';
import { CategorySkeleton, UmkmCardSkeleton } from '@/components/skeletons';
import ConfirmModal from '@/components/ui/ConfirmModal';
import {
  useApproveUmkm,
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useDeleteUmkm,
  useUmkmAdmin,
} from '@/hooks/useUmkm';
import { usePageMeta } from '@/hooks/usePageMeta';
import useNavigation from '@/hooks/useNavigation';
import { prefersReducedMotion } from '@/utils/motion';
import { getListParam, setListParam, setSearchParam } from '@/utils/queryParams';
import type { AdminUmkmItem, Category } from '@/types';
import CategoryFilter from './CategoryFilter';
import UmkmAdminCard from './UmkmAdminCard';

type StatusFilter = 'all' | 'active' | 'pending';

const QUERY_KEYS = {
  search: 'q',
  categories: 'kategori',
  status: 'status',
} as const;

function parseStatus(value: string | null): StatusFilter {
  return value === 'active' || value === 'pending' ? value : 'all';
}

export default function UmkmAdmin() {
  usePageMeta('Kelola UMKM');
  const { goToUmkmDetail } = useNavigation();
  const navigate = useNavigate();
  const { data: umkm = [], isLoading: umkmLoading } = useUmkmAdmin();
  const { data: categories = [], isLoading: catLoading } = useCategories();
  const deleteUmkm = useDeleteUmkm();
  const approveUmkm = useApproveUmkm();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();

  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get(QUERY_KEYS.search) ?? '';
  const selectedCategories = useMemo(
    () => getListParam(searchParams, QUERY_KEYS.categories),
    [searchParams],
  );
  const selectedStatus = parseStatus(searchParams.get(QUERY_KEYS.status));

  const [showModal, setShowModal] = useState(false);
  const [umkmToDelete, setUmkmToDelete] = useState<AdminUmkmItem | null>(null);
  const [umkmToApprove, setUmkmToApprove] = useState<AdminUmkmItem | null>(null);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const categoryInputRef = useRef<HTMLInputElement>(null);

  const updateQuery = useCallback(
    (
      patch: { search?: string; categories?: string[]; status?: StatusFilter },
      options?: { replace?: boolean },
    ) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (patch.search !== undefined) {
            setSearchParam(next, QUERY_KEYS.search, patch.search);
          }
          if (patch.categories !== undefined) {
            setListParam(next, QUERY_KEYS.categories, patch.categories);
          }
          if (patch.status !== undefined) {
            if (patch.status === 'all') next.delete(QUERY_KEYS.status);
            else next.set(QUERY_KEYS.status, patch.status);
          }
          return next;
        },
        options,
      );
    },
    [setSearchParams],
  );

  // Buang kategori dari URL yang sudah tidak ada di daftar kategori API.
  useEffect(() => {
    if (catLoading || categories.length === 0) return;
    const valid = selectedCategories.filter((name) =>
      categories.some((category) => category.name === name),
    );
    if (valid.length !== selectedCategories.length) {
      updateQuery({ categories: valid }, { replace: true });
    }
  }, [catLoading, categories, selectedCategories, updateQuery]);

  const isLoading = umkmLoading || catLoading;

  const handleCategoryChange = (cat: string) => {
    const next = selectedCategories.includes(cat)
      ? selectedCategories.filter((item) => item !== cat)
      : [...selectedCategories, cat];
    updateQuery({ categories: next });
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filteredUMKM = umkm.filter((item) => {
    const matchCategory =
      selectedCategories.length === 0 || selectedCategories.includes(item.category);
    const matchStatus = selectedStatus === 'all' || item.status === selectedStatus;
    const matchSearch =
      !normalizedSearch ||
      item.name.toLowerCase().includes(normalizedSearch) ||
      item.id.toLowerCase().includes(normalizedSearch);
    return matchCategory && matchStatus && matchSearch;
  });

  const handleApply = () => {
    setShowModal(false);
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const closeAddCategoryModal = () => {
    setShowAddCategoryModal(false);
    setNewCategoryName('');
  };

  const handleAddCategory = () => {
    const name = newCategoryName.trim();
    if (!name) {
      toast.error('Nama kategori tidak boleh kosong');
      return;
    }
    createCategory.mutate(name, {
      onSuccess: () => {
        closeAddCategoryModal();
      },
    });
  };

  const handleView = (item: AdminUmkmItem) => {
    if (item.status === 'active') goToUmkmDetail(item.id);
    else navigate(`/admin/umkm/edit/${item.id}`);
  };

  const activeFilterCount = selectedCategories.length + (selectedStatus === 'all' ? 0 : 1);

  return (
    <div className={ADMIN_PAGE_CLASS}>
      <AdminPageHeader
        title="Kelola UMKM"
        actions={
          <>
            <AdminSearchField
              value={search}
              onChange={(value) => updateQuery({ search: value }, { replace: true })}
              placeholder="Cari nama atau ID UMKM..."
              ariaLabel="Cari nama atau ID UMKM"
            />
            <div className="flex w-full items-center gap-2 md:w-auto">
              <select
                value={selectedStatus}
                onChange={(event) =>
                  updateQuery({ status: parseStatus(event.target.value) })
                }
                aria-label="Filter status UMKM"
                className={`${ADMIN_SELECT_INLINE_CLASS} h-10 min-w-0 flex-1 py-0 md:w-40 md:flex-none`}
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="pending">Pending</option>
              </select>
              <button
                type="button"
                onClick={() => navigate('/admin/umkm/tambah')}
                className={ADMIN_ICON_BTN_CLASS}
                aria-label="Tambah UMKM"
                title="Tambah UMKM"
              >
                <Plus />
              </button>
            </div>
          </>
        }
      />

      <div className="mt-6 flex flex-col gap-5 md:flex-row">
        {isLoading ? (
          <CategorySkeleton />
        ) : (
          <aside className="hidden h-fit w-[15%] min-w-[170px] shrink-0 md:sticky md:top-5 md:block">
            <h2 className="mb-5 text-lg leading-snug font-bold text-site-navy">Pilih Kategori</h2>
            <CategoryFilter
              categories={categories}
              selected={selectedCategories}
              onSelectAll={() => updateQuery({ categories: [] })}
              onToggle={handleCategoryChange}
              onDelete={setCategoryToDelete}
              onAdd={() => setShowAddCategoryModal(true)}
            />
          </aside>
        )}

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="fixed right-5 bottom-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full bg-site-blue-500 px-4 py-3.5 text-white shadow-[0_18px_36px_-16px_--alpha(var(--color-site-blue-500)/90%)] transition-[filter] duration-200 hover:brightness-[0.92] md:hidden"
          aria-label="Filter Kategori"
        >
          <FilterLucide className="h-5 w-5" aria-hidden="true" />
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] leading-none font-extrabold text-site-blue-600">
              {activeFilterCount}
            </span>
          )}
        </button>

        <Modal
          open={showModal}
          onClose={() => setShowModal(false)}
          title="Pilih Kategori"
          size="md"
          variant="sheet"
          showCloseButton
          closeLabel="Tutup filter kategori"
          backdropClassName="md:hidden"
        >
          <CategoryFilter
            categories={categories}
            selected={selectedCategories}
            onSelectAll={() => updateQuery({ categories: [] })}
            onToggle={handleCategoryChange}
            onDelete={setCategoryToDelete}
            onAdd={() => {
              setShowModal(false);
              setShowAddCategoryModal(true);
            }}
            mobile
            onApply={handleApply}
          />
        </Modal>

        <section className="min-w-0 flex-1" aria-labelledby="admin-umkm-list-heading">
          <h2
            id="admin-umkm-list-heading"
            className="mb-6 text-2xl leading-tight font-extrabold tracking-[-0.02em] text-site-navy"
          >
            UMKM Manukan Wetan
          </h2>
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <UmkmCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredUMKM.length === 0 ? (
                <p className="col-span-full rounded-2xl border border-dashed border-site-line-strong bg-white px-4 py-10 text-center text-sm text-site-slate">
                  UMKM tidak ditemukan
                </p>
              ) : (
                filteredUMKM.map((item) => (
                  <UmkmAdminCard
                    key={item.id}
                    item={item}
                    onDelete={setUmkmToDelete}
                    onEdit={(id) => navigate(`/admin/umkm/edit/${id}`)}
                    onApprove={setUmkmToApprove}
                    onView={handleView}
                  />
                ))
              )}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        isOpen={!!umkmToDelete}
        onClose={() => setUmkmToDelete(null)}
        onConfirm={() => {
          if (!umkmToDelete) return;
          deleteUmkm.mutate(umkmToDelete.id, { onSettled: () => setUmkmToDelete(null) });
        }}
        title="Konfirmasi Hapus UMKM"
        message={
          <>
            <p>
              Apakah Anda yakin ingin menghapus UMKM{' '}
              <span className="font-semibold">&quot;{umkmToDelete?.name}&quot;</span>?
            </p>
            <p className="mt-1 text-xs font-medium text-site-red-strong">
              Semua produk, foto UMKM, dan foto produk yang terkait juga akan dihapus.
            </p>
          </>
        }
        confirmText="Hapus"
        isLoading={deleteUmkm.isPending}
        variant="danger"
      />

      <ConfirmModal
        isOpen={!!umkmToApprove}
        onClose={() => setUmkmToApprove(null)}
        onConfirm={() => {
          if (!umkmToApprove) return;
          approveUmkm.mutate(umkmToApprove.id, { onSettled: () => setUmkmToApprove(null) });
        }}
        title="Konfirmasi Setujui UMKM"
        message={
          <p>
            Apakah Anda yakin ingin menyetujui UMKM{' '}
            <span className="font-semibold">&quot;{umkmToApprove?.name}&quot;</span>?
          </p>
        }
        confirmText="Setujui"
        isLoading={approveUmkm.isPending}
        variant="success"
      />

      <ConfirmModal
        isOpen={!!categoryToDelete}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={() => {
          if (!categoryToDelete) return;
          const deletedName = categoryToDelete.name;
          deleteCategory.mutate(categoryToDelete.id, {
            onSuccess: () => {
              updateQuery({
                categories: selectedCategories.filter((name) => name !== deletedName),
              });
            },
            onSettled: () => setCategoryToDelete(null),
          });
        }}
        title="Konfirmasi Hapus Kategori"
        message={
          <>
            <p>
              Apakah Anda yakin ingin menghapus kategori{' '}
              <span className="font-semibold">&quot;{categoryToDelete?.name}&quot;</span>?
            </p>
            <p className="mt-1 text-xs font-medium text-site-red-strong">
              Kategori yang masih digunakan oleh UMKM tidak dapat dihapus.
            </p>
          </>
        }
        confirmText="Hapus"
        isLoading={deleteCategory.isPending}
        variant="danger"
      />

      <Modal
        open={showAddCategoryModal}
        onClose={closeAddCategoryModal}
        title="Tambah Kategori Baru"
        size="sm"
        initialFocusRef={categoryInputRef}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleAddCategory();
          }}
          className="space-y-5"
        >
          <div>
            <label htmlFor="new-category-name" className="sr-only">
              Nama kategori
            </label>
            <input
              ref={categoryInputRef}
              id="new-category-name"
              type="text"
              placeholder="Nama kategori"
              value={newCategoryName}
              onChange={(event) => setNewCategoryName(event.target.value)}
              className={ADMIN_INPUT_CLASS}
              maxLength={100}
              required
            />
          </div>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={closeAddCategoryModal}
              className={ADMIN_BTN_SECONDARY_CLASS}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={createCategory.isPending || !newCategoryName.trim()}
              className={ADMIN_BTN_PRIMARY_CLASS}
            >
              {createCategory.isPending ? 'Menambahkan...' : 'Tambah Kategori'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
