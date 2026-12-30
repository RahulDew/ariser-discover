import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaExternalLinkAlt, FaShoppingBag, FaStar } from "react-icons/fa";
import { sanitizeHttpUrl } from "../../lib/url";
import { NoData } from "../../components/NoData";
import { buildStableResultKeys } from "../../lib/bento";

interface ShoppingItem {
  title: string;
  source: string;
  link: string;
  price: string;
  imageUrl?: string;
  rating?: number;
  ratingCount?: number;
  delivery?: string;
  returns?: string;
}

interface ShoppingResultsProps {
  data: {
    shopping?: ShoppingItem[];
  };
  cardVariants: any;
}

const ShoppingCard: React.FC<{ item: ShoppingItem; variants: any }> = ({
  item,
  variants,
}) => {
  const [imgError, setImgError] = useState(false);
  const hasImage = Boolean(item.imageUrl?.trim()) && !imgError;
  const ratingValid =
    typeof item.rating === "number" && Number.isFinite(item.rating) && item.rating > 0;
  const perkLabel = item.delivery?.trim() || item.returns?.trim();

  return (
    <motion.a
      href={sanitizeHttpUrl(item.link)}
      rel="noopener noreferrer"
      variants={variants}
      aria-label={`${item.title} — ${item.price} on ${item.source}`}
      className="group relative block aspect-[4/5] rounded-3xl overflow-hidden bg-stone-50/95 dark:bg-stone-100/[0.92] ring-1 ring-inset ring-theme-border/30 shadow-xs hover:shadow-xl transition-all duration-200 select-none"
    >
      <div className="w-full h-full flex items-center justify-center p-5 pb-12">
        {hasImage ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-theme-text/30">
            <FaShoppingBag className="text-3xl" />
          </div>
        )}
      </div>

      {/* Bottom dark gradient + product info; hidden smoothly on hover to show clean product photo */}
      <div
        className={`absolute inset-x-0 bottom-0 z-10 pointer-events-none bg-gradient-to-t from-black/90 via-black/65 to-transparent pt-16 px-4 pb-4 flex flex-col justify-end gap-1.5 transition-opacity duration-200 ${
          hasImage ? "opacity-100 group-hover:opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-white/80 truncate">
            {item.source}
          </span>
          {ratingValid && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold text-white flex-shrink-0">
              <FaStar className="text-amber-400 text-[9px]" />
              <span>{item.rating!.toFixed(1)}</span>
              {item.ratingCount ? (
                <span className="text-white/75">({item.ratingCount.toLocaleString()})</span>
              ) : null}
            </span>
          )}
        </div>
        <h4 className="text-sm font-bold text-white leading-snug font-serif-lumen line-clamp-2 drop-shadow-xs">
          {item.title}
        </h4>
        {perkLabel && (
          <span className="text-[10px] font-bold text-emerald-200 truncate">
            {perkLabel}
          </span>
        )}
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-base font-extrabold text-white font-serif-lumen italic">
            {item.price}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-theme-accent text-white rounded-full text-[11px] font-bold shadow-sm">
            <span>Shop</span>
            <FaExternalLinkAlt className="text-[8px]" />
          </span>
        </div>
      </div>
    </motion.a>
  );
};

export const ShoppingResults: React.FC<ShoppingResultsProps> = ({ data, cardVariants }) => {
  const shoppingList = data?.shopping || [];

  if (shoppingList.length === 0) {
    return <NoData resultType="shopping" />;
  }

  const keys = buildStableResultKeys(
    shoppingList,
    (item) => `${item.link || ""}|${item.title || ""}`
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5 animate-fade-in">
      {shoppingList.map((item, idx) => (
        <ShoppingCard key={keys[idx]} item={item} variants={cardVariants} />
      ))}
    </div>
  );
};
