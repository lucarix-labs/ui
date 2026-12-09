import type { GalleryImage } from "@lucarix/ui";
import mars from "./assets/mars.jpg";
import moon from "./assets/moon.jpg";

// Vite imports an asset URL and Next.js imports its image metadata.
function assetUrl(image: string | { src: string }) {
  return typeof image === "string" ? image : image.src;
}

export const galleryImages: readonly GalleryImage[] = [
  {
    id: "moon",
    src: assetUrl(moon),
    alt: "Near side of the Moon",
    caption: "The Moon as seen by Clementine",
  },
  {
    id: "mars",
    src: assetUrl(mars),
    alt: "Global color view of Mars",
    caption: "Mars as seen by Mars Global Surveyor",
  },
];
