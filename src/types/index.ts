// ============================================
// Entity Types
// ============================================

export interface Category {
  id: string;
  name: string;
}

export interface UmkmProduct {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
}

export interface Umkm {
  id: string;
  name: string;
  description: string;
  image: string | null;
  address: string;
  phone: string;
  latitude: number | null;
  longitude: number | null;
  status: 'active' | 'pending';
  category: Category;
  product: UmkmProduct[];
}

/** UMKM list item (from /umkm endpoint — flattened) */
export interface UmkmListItem {
  id: string;
  name: string;
  description: string;
  image: string | null;
  address: string;
  category: string;
  lowestPrice: number | null;
  productCount: number;
}

/** UMKM list item (from /dashboard endpoint — nested category) */
export interface UmkmDashboardItem {
  id: string;
  name: string;
  description: string;
  image: string | null;
  address: string;
  category: Category;
  lowestPrice: number | null;
  _count: { product: number };
}

export interface News {
  id: string;
  title: string;
  content: string;
  image: string | null;
  created_at: string;
}

export interface UserInfo {
  telp: string | null;
  email: string | null;
  instagram: string | null;
}

// ============================================
// API Response Types
// ============================================

export interface DashboardResponse {
  news: {
    total: number;
    items: News[];
  };
  umkm: {
    total: number;
    items: UmkmDashboardItem[];
  };
}

export interface DashboardStats {
  totalBerita: number;
  totalUmkmAktif: number;
  totalUmkmPending: number;
}

export interface AdminUmkmItem {
  id: string;
  name: string;
  description: string;
  address: string;
  image: string | null;
  status: 'active' | 'pending';
  phone?: string;
  category: string;
  lowestPrice: number | null;
  productCount: number;
}

// ============================================
// Form / Input Types
// ============================================

export interface RegisterProductInput {
  nama: string;
  deskripsi: string;
  harga: string;
  foto: File | null;
}

export interface RegisterUmkmInput {
  foto: File | null;
  nama: string;
  telp: string;
  deskripsi: string;
  kategori: string;
  alamat: string;
  latitude: number;
  longitude: number;
  produk: RegisterProductInput[];
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface UpdateProfileInput {
  telp?: string;
  email?: string;
  instagram?: string;
  currentPassword?: string;
  newPassword?: string;
}
