import { useCallback, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { WA_ADMIN_NUMBER } from '@/constants';
import useUmkmCart from '@/hooks/useUmkmCart';
import type { Umkm, UmkmProduct } from '@/types';
import { buildWhatsAppUrl, normalizePhoneNumber } from '@/utils/phone';
import { prefersReducedMotion } from '@/utils/motion';
import {
  MAX_CART_QUANTITY,
  buildCartCheckoutMessage,
} from '@/utils/umkmCart';
import SiteContainer from '@/components/site/SiteContainer';
import UmkmCartBar from '../cart/UmkmCartBar';
import UmkmCartDrawer from '../cart/UmkmCartDrawer';
import UmkmDetailHero from './UmkmDetailHero';
import UmkmLocationSection from './UmkmLocationSection';
import UmkmProductSection from './UmkmProductSection';

export default function UmkmDetailContent({ umkm }: { umkm: Umkm }) {
  const waNumber = normalizePhoneNumber(umkm.phone, WA_ADMIN_NUMBER);
  const contactUrl = buildWhatsAppUrl(waNumber, `Permisi saya apa benar ini dengan umkm ${umkm.name}?`);
  const products = useMemo(() => umkm.product ?? [], [umkm.product]);
  const cart = useUmkmCart(umkm.id, products);
  const [cartOpen, setCartOpen] = useState(false);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const openCart = useCallback(() => {
    toast.dismiss('umkm-cart-add');
    setCartOpen(true);
  }, []);

  const cartQuantities = useMemo(
    () => new Map(cart.items.map((item) => [item.productId, item.quantity])),
    [cart.items],
  );
  const hasCartItems = cart.totalItems > 0;
  const checkoutUrl = buildWhatsAppUrl(
    waNumber,
    buildCartCheckoutMessage(umkm.name, cart.items, cart.totalPrice),
  );

  const handleIncrementProduct = (product: UmkmProduct) => {
    const currentQuantity = cartQuantities.get(product.id) ?? 0;
    if (currentQuantity >= MAX_CART_QUANTITY) {
      toast.error(`Maksimal ${MAX_CART_QUANTITY} item per produk`);
      return;
    }
    cart.addItem(product);
    toast.success(
      currentQuantity === 0
        ? `${product.name} ditambahkan ke keranjang`
        : `Jumlah ${product.name} jadi ${currentQuantity + 1}`,
      { id: 'umkm-cart-add' },
    );
  };

  const handleDecrementProduct = (product: UmkmProduct) => {
    toast.dismiss('umkm-cart-add');
    cart.decrement(product.id);
  };

  const handleBrowseProducts = () => {
    setCartOpen(false);
    window.setTimeout(() => {
      document
        .getElementById('ukd-products-heading')
        ?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
    }, 80);
  };

  return (
    <>
      <main
        id="main-content"
        tabIndex={-1}
        className={`outline-none ${hasCartItems ? 'flex-1 pb-24 sm:pb-28' : 'flex-1'}`}
      >
        <UmkmDetailHero umkm={umkm} productCount={products.length} contactUrl={contactUrl} />

        <SiteContainer className="pt-9 pb-2 below-640:pt-7">
          <UmkmLocationSection umkm={umkm} />
          <UmkmProductSection
            umkmName={umkm.name}
            products={products}
            contactUrl={contactUrl}
            cartQuantities={cartQuantities}
            totalItems={cart.totalItems}
            onIncrement={handleIncrementProduct}
            onDecrement={handleDecrementProduct}
            onOpenCart={openCart}
          />
        </SiteContainer>
      </main>

      {hasCartItems && !cartOpen && (
        <UmkmCartBar
          totalItems={cart.totalItems}
          totalPrice={cart.totalPrice}
          checkoutUrl={checkoutUrl}
          onOpenCart={openCart}
        />
      )}

      {cartOpen && (
        <UmkmCartDrawer
          umkmName={umkm.name}
          items={cart.items}
          totalItems={cart.totalItems}
          totalPrice={cart.totalPrice}
          checkoutUrl={checkoutUrl}
          onIncrement={cart.increment}
          onDecrement={cart.decrement}
          onRemove={cart.removeItem}
          onBrowseProducts={handleBrowseProducts}
          onClose={closeCart}
        />
      )}
    </>
  );
}
