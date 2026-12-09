import { useRef } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Button } from "./button.js";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./dialog.js";
import { clamp, useControlledValue } from "./advanced-state.js";
import styles from "../styles/advanced.module.css";

export interface CarouselSlide {
  id: string;
  label: string;
  content: ReactNode;
}
export interface CarouselProps {
  label: string;
  slides: readonly CarouselSlide[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  previousLabel?: string;
  nextLabel?: string;
  loop?: boolean;
}

export function Carousel({
  label,
  slides,
  index,
  defaultIndex = 0,
  onIndexChange,
  previousLabel = "Previous slide",
  nextLabel = "Next slide",
  loop = false,
}: CarouselProps) {
  const [value, setValue] = useControlledValue(
    index,
    defaultIndex,
    onIndexChange,
  );
  const current = Math.floor(clamp(value, 0, Math.max(0, slides.length - 1)));
  const slide = slides[current];
  if (!slide) return null;
  const last = slides.length - 1;
  const canMove = (offset: number) =>
    last > 0 && (loop || (current + offset >= 0 && current + offset <= last));
  function move(offset: number) {
    if (canMove(offset))
      setValue((current + offset + slides.length) % slides.length);
  }
  function keydown(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.target !== event.currentTarget ||
      (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
    )
      return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    event.preventDefault();
    move((event.key === "ArrowRight") !== rtl ? 1 : -1);
  }

  return (
    <section
      aria-label={label}
      aria-roledescription="carousel"
      className={styles.carousel}
    >
      <div
        role="group"
        aria-label={`${current + 1} of ${slides.length}: ${slide.label}`}
        aria-roledescription="slide"
        tabIndex={0}
        className={styles.slide}
        onKeyDown={keydown}
      >
        <div key={slide.id}>{slide.content}</div>
      </div>
      <div className={styles.carouselNav}>
        <Button
          size="sm"
          variant="outline"
          disabled={!canMove(-1)}
          onClick={() => move(-1)}
        >
          {previousLabel}
        </Button>
        <span role="status">
          {current + 1} / {slides.length}
          <span className={styles.srOnly}> {slide.label}</span>
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={!canMove(1)}
          onClick={() => move(1)}
        >
          {nextLabel}
        </Button>
      </div>
    </section>
  );
}

export interface GalleryImage {
  id: string;
  src: string;
  thumbnailSrc?: string;
  alt: string;
  caption?: string;
}
export interface ImageGalleryProps {
  images: readonly GalleryImage[];
  label: string;
  description?: string;
  closeLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  imageId?: string | null;
  defaultImageId?: string;
  onImageChange?: (id: string | null) => void;
}

export function ImageGallery({
  images,
  label,
  description = "Browse the full-size images.",
  closeLabel = "Close gallery",
  previousLabel = "Previous image",
  nextLabel = "Next image",
  imageId,
  defaultImageId,
  onImageChange,
}: ImageGalleryProps) {
  const [current, setCurrent] = useControlledValue(
    imageId,
    defaultImageId ?? null,
    onImageChange,
  );
  const opener = useRef<HTMLButtonElement | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const index = images.findIndex(({ id }) => id === current);
  const slides = images.map((image) => ({
    id: image.id,
    label: image.alt,
    content: (
      <figure className={styles.galleryFigure}>
        <img src={image.src} alt={image.alt} />
        {image.caption && <figcaption>{image.caption}</figcaption>}
      </figure>
    ),
  }));

  return (
    <section aria-label={label}>
      <Dialog
        open={index !== -1}
        onOpenChange={(open) => {
          if (!open) setCurrent(null);
        }}
      >
        <ul className={styles.gallery} role="list">
          {images.map((image) => (
            <li key={image.id}>
              <button
                type="button"
                aria-label={image.caption ? undefined : `View ${image.alt}`}
                aria-haspopup="dialog"
                className={styles.thumbnail}
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setCurrent(image.id);
                }}
              >
                <img
                  src={image.thumbnailSrc ?? image.src}
                  alt=""
                  loading="lazy"
                />
                {image.caption && <span>{image.caption}</span>}
              </button>
            </li>
          ))}
        </ul>
        <DialogContent
          className={styles.lightbox}
          onOpenAutoFocus={(event) => {
            if (close.current) {
              event.preventDefault();
              close.current.focus();
            }
          }}
          onCloseAutoFocus={(event) => {
            if (opener.current?.isConnected) {
              event.preventDefault();
              opener.current.focus();
            }
          }}
        >
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
          <Carousel
            label={label + " images"}
            slides={slides}
            index={index}
            onIndexChange={(next) => {
              const image = images[next];
              if (image) setCurrent(image.id);
            }}
            previousLabel={previousLabel}
            nextLabel={nextLabel}
          />
          <DialogClose asChild>
            <Button variant="outline" ref={close}>
              {closeLabel}
            </Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </section>
  );
}
