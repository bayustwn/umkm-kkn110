import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ScrollToTop from '@/components/ScrollToTop';
import RouteErrorBoundary from '@/components/RouteErrorBoundary';
import RouteFallback from '@/components/RouteFallback';
import ProtectAdmin from '@/components/guards/ProtectAdmin';
import AdminLayout from '@/components/layout/AdminLayout';

const Home = lazy(() => import('@/pages/home/Home'));
const NotFound = lazy(() => import('@/pages/404/NotFound'));
const News = lazy(() => import('@/pages/news/News'));
const NewsDetail = lazy(() => import('@/pages/news/detail/NewsDetail'));
const UmkmPage = lazy(() => import('@/pages/umkm/Umkm'));
const UmkmDetail = lazy(() => import('@/pages/umkm/detail/UmkmDetail'));
const Register = lazy(() => import('@/pages/register/Register'));
const Login = lazy(() => import('@/pages/admin/login/Login'));
const Dashboard = lazy(() => import('@/pages/admin/dashboard/Dashboard'));
const AdminUmkm = lazy(() => import('@/pages/admin/umkm/Umkm'));
const AdminNews = lazy(() => import('@/pages/admin/news/News'));
const AddNews = lazy(() => import('@/pages/admin/news/AddNews'));
const EditNews = lazy(() => import('@/pages/admin/news/EditNews'));
const AddUmkm = lazy(() => import('@/pages/admin/umkm/AddUmkm'));
const EditUmkm = lazy(() => import('@/pages/admin/umkm/EditUmkm'));

const AdminRoute = ({ children }: { children: React.ReactNode }) => (
  <ProtectAdmin>
    <AdminLayout>{children}</AdminLayout>
  </ProtectAdmin>
);

const adminRoutes = [
  { path: '/admin/dashboard', element: <Dashboard /> },
  { path: '/admin/berita', element: <AdminNews /> },
  { path: '/admin/berita/tambah', element: <AddNews /> },
  { path: '/admin/berita/edit/:id', element: <EditNews /> },
  { path: '/admin/umkm', element: <AdminUmkm /> },
  { path: '/admin/umkm/tambah', element: <AddUmkm /> },
  { path: '/admin/umkm/edit/:id', element: <EditUmkm /> },
];

const publicRoutes = [
  { path: '/', element: <Home /> },
  { path: '/berita', element: <News /> },
  { path: '/berita/:id', element: <NewsDetail /> },
  { path: '/umkm', element: <UmkmPage /> },
  { path: '/umkm/:id', element: <UmkmDetail /> },
  { path: '/register', element: <Register /> },
];

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <RouteErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {publicRoutes.map((route) => (
              <Route key={route.path} path={route.path} element={route.element} />
            ))}

            {adminRoutes.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                element={<AdminRoute>{route.element}</AdminRoute>}
              />
            ))}

            <Route path="/admin/login" element={<Login />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
