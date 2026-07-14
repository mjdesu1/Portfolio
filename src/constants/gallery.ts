import type { GalleryItem } from "@/types";
import Image1 from "@/assets/images/gallery/1.jpeg";
import Image2 from "@/assets/images/gallery/2.jpeg";
import Image3 from "@/assets/images/gallery/3.jpeg";
import Image4 from "@/assets/images/gallery/4.jpeg";
import Image5 from "@/assets/images/gallery/5.jpeg";
import GritNexus from "@/assets/images/gallery/GritNexus.jpg";

export const galleryData: GalleryItem[] = [
  {
    id: 1,
    imgSrc: GritNexus,
    title: "Grit Golfers LLC",
  },
  {
    id: 2,
    imgSrc: Image1,
  },
  {
    id: 3,
    imgSrc: Image2,
  },
  {
    id: 4,
    imgSrc: Image3,
  },
  {
    id: 5,
    imgSrc: Image4,
  },
  {
    id: 6,
    imgSrc: Image5,
  },
];
