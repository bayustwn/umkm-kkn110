import { useParams } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import useNavigation from '@/hooks/useNavigation';
import { useNewsById, useOtherNews } from '@/hooks/useNews';
import { FullPageLoader } from '@/components/skeletons';
import { formatDate } from '@/utils/formatDate';

export default function BeritaDetail() {
  const { goToNewsDetail, goToNews } = useNavigation();
  const { id } = useParams();

  const { data: news, isLoading: newsLoading, isError } = useNewsById(id);
  const { data: otherNews = [], isLoading: otherLoading } = useOtherNews(id);

  const isLoading = newsLoading || otherLoading;

  if (isLoading) return <FullPageLoader message="Memuat detail berita..." />;

  if (isError || !news) {
    return (
      <div className="site-page">
        <Navbar />
        <main className="site-container flex-1 py-10 md:py-[3%]">
          <div className="flex flex-col items-start gap-4 mt-12 md:mt-20">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
              Berita tidak ditemukan
            </h1>
            <p className="text-gray-600">
              Berita yang Anda cari tidak tersedia atau telah dihapus.
            </p>
            <button
              type="button"
              onClick={goToNews}
              className="px-6 py-2 rounded-full bg-primary text-white font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
            >
              Kembali ke Berita
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="site-page">
      <Navbar />
      <main className="site-container flex-1 py-10 md:py-[3%]">
        <div className="flex flex-col xl:flex-row gap-8 mt-12 md:mt-20">
          <div className="w-full xl:w-[70%] text-sm md:text-lg flex flex-col gap-3">
            <p className="text-black/80">{formatDate(news.created_at)}</p>
            <h1 className="text-3xl md:text-5xl font-semibold">{news.title}</h1>
            {news.image ? (
              <img
                src={news.image}
                className="w-full rounded-lg my-5 object-cover h-80 md:h-150"
                alt={news.title}
              />
            ) : (
              <div className="w-full rounded-lg my-5 h-80 md:h-150 bg-gray-100" />
            )}
            <div className="w-full text-justify whitespace-pre-wrap break-words leading-relaxed">
              {news.content}
            </div>
          </div>
          <div className="w-full xl:w-[30%] xl:sticky xl:top-8 h-fit">
            <h1 className="font-semibold text-xl">Berita Lainnya</h1>
            <div className="flex flex-col gap-1 md:gap-3 mt-5">
              {otherNews.map((item) => (
                <div key={item.id} className="w-full flex flex-row gap-3 items-center mb-3">
                  {item.image ? (
                    <img
                      src={item.image}
                      className="h-30 md:h-35 rounded-md w-24 md:w-40 object-cover"
                      alt={item.title}
                    />
                  ) : (
                    <div className="h-30 md:h-35 rounded-md w-24 md:w-40 bg-gray-100" />
                  )}
                  <div className="flex flex-col gap-2 w-full min-w-0">
                    <p className="text-xs md:text-sm">{formatDate(item.created_at)}</p>
                    <h1 className="font-bold line-clamp-1">{item.title}</h1>
                    <p className="line-clamp-2 text-xs md:text-sm">{item.content}</p>
                    <button
                      type="button"
                      onClick={() => goToNewsDetail(item.id)}
                      className="text-left text-xs md:text-sm font-medium mt-1 cursor-pointer w-fit hover:pl-1 pl-0 transition-all text-primary"
                    >
                      Lihat →
                    </button>
                  </div>
                </div>
              ))}
              <div className="w-fit flex flex-row w-full mt-3 md:mt-1 justify-center">
                <button
                  type="button"
                  onClick={goToNews}
                  className="border md:text-md text-sm cursor-pointer hover:scale-105 transition-all py-2 px-5 rounded-full"
                >
                  Lihat Selengkapnya...
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
