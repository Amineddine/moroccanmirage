import Image from "next/image";
import Link from "next/link";
import { dims } from "@/data/image-sizes";
import { PhotoFlag } from "./Plane";

/**
 * A catalogue card — places, day trips, journal entries. The picture keeps its
 * own ratio (uncropped, box reserved from the size manifest); the text sits
 * under it on the limestone, and the whole card is one link.
 */
export default function Card({
  href,
  image,
  eyebrow,
  title,
  note,
  meta,
  flag,
  priority,
  sizes = "(min-width: 1100px) 30vw, (min-width: 700px) 46vw, 92vw",
}: {
  href: string;
  image: { src: string; alt: string };
  eyebrow?: string;
  title: string;
  note?: string;
  meta?: string;
  flag?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  const { width, height } = dims(image.src);
  return (
    <Link href={href} className="card" data-label={title}>
      <span className="card__img reveal">
        <Image src={image.src} alt={image.alt} width={width} height={height} sizes={sizes} priority={priority} />
        <PhotoFlag show={flag} />
      </span>
      <span className="card__body rise">
        {eyebrow && <span className="card__eyebrow">{eyebrow}</span>}
        <span className="card__title">{title}</span>
        {note && <span className="card__note">{note}</span>}
        {meta && <span className="card__meta">{meta}</span>}
      </span>
    </Link>
  );
}
