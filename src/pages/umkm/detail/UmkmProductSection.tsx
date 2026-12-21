import type { UmkmProduct } from '@/types';
import { StoreIcon, WhatsAppIcon } from '@/components/icons';
import SectionHeader from '@/components/site/SectionHeader';
import StateCard from '@/components/site/StateCard';
import { STATE_ACTION_WA_CLASS } from '@/components/site/styles';
import UmkmCartTrigger from '../cart/UmkmCartTrigger';
import UmkmProductCard from './UmkmProductCard';

interface UmkmProductSectionProps {
  umkmName: string;
  products: UmkmProduct[];
  contactUrl: string;
  cartQuantities: Map<string, number>;
  totalItems: number;
  onIncrement: (product: UmkmProduct) => void;
  onDecrement: (product: UmkmProduct) => void;
  onOpenCart: () => void;
}

export default function UmkmProductSection({
  umkmName,
  products,
  contactUrl,
  cartQuantities,
  totalItems,
  onIncrement,
  onDecrement,
  onOpenCart,
}: UmkmProductSectionProps) {
  return (
    <section className="mt-11 below-640:mt-[34px]" aria-labelledby="ukd-products-heading">
      <SectionHeader
        eyebrow="Katalog Produk"
        title="Produk yang tersedia"
        headingId="ukd-products-heading"
        description={
          products.length > 0
            ? `${products.length} produk dari ${umkmName}. Atur jumlah, lalu pesan lewat WhatsApp.`
            : `Belum ada produk yang ditambahkan oleh ${umkmName}.`
        }
        spacing="compact"
        actions={<UmkmCartTrigger count={totalItems} onClick={onOpenCart} />}
      />

      {products.length > 0 ? (
        <div className="grid grid-cols-4 gap-5 below-1180:grid-cols-3 below-900:grid-cols-2 below-640:gap-3.5">
          {products.map((product, index) => (
            <UmkmProductCard
              key={product.id}
              product={product}
              cartQuantity={cartQuantities.get(product.id) ?? 0}
              onIncrement={onIncrement}
              onDecrement={onDecrement}
              delayMs={(index % 4) * 70}
            />
          ))}
        </div>
      ) : (
        <StateCard
          icon={<StoreIcon />}
          title="Belum ada produk"
          description="Hubungi UMKM ini langsung via WhatsApp untuk menanyakan produk yang tersedia."
        >
          <a
            className={STATE_ACTION_WA_CLASS}
            href={contactUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon />
            Hubungi via WhatsApp
          </a>
        </StateCard>
      )}
    </section>
  );
}
