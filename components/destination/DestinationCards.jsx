import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";

/** Lưới thẻ điểm đến, mỗi thẻ dẫn tới /diem-den/<slug>. */
export default function DestinationCards({ destinations = [], title, showProvince = false }) {
  if (!destinations.length) return null;

  return (
    <section className="max-w-[1170px] mx-auto px-4 py-8 lg:py-12">
      {title && (
        <h2 className="text-2xl md:text-4xl font-bold text-secondary mb-6 lg:mb-8 uppercase text-center text-balance tracking-wide lg:tracking-widest font-primary">
          {title}
        </h2>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {destinations.map((d) => (
          <Link
            key={d._id}
            href={`/diem-den/${d.slug}`}
            className="group relative h-64 overflow-hidden rounded-2xl bg-gray-200"
          >
            {d.banner && (
              <Image
                src={d.banner}
                alt={d.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
              <p className="font-script-2 text-4xl leading-none">{d.name}</p>
              {showProvince && d.province?.name && (
                <span className="mt-1 flex items-center gap-1 text-sm opacity-90">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  {d.province.name}
                </span>
              )}
              {d.shortDescription && (
                <p className="mt-2 text-sm opacity-90 line-clamp-2">{d.shortDescription}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
