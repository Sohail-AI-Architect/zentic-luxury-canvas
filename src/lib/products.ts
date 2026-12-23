import p1 from "@/assets/p1.jpg";
import p2 from "@/assets/p2.jpg";
import p3 from "@/assets/p3.jpg";
import p4 from "@/assets/p4.jpg";
import p5 from "@/assets/p5.jpg";
import p6 from "@/assets/p6.jpg";
import p7 from "@/assets/p7.jpg";
import p8 from "@/assets/p8.jpg";
import catFabric from "@/assets/cat-fabric.jpg";
import catUnstitched from "@/assets/cat-unstitched.jpg";

export const CATEGORIES = [
  "New Arrivals",
  "Luxury Pret",
  "Luxury Formals",
  "Home Accessories",
  "Kidswear",
  "M.Luxe Fabrics",
  "Unstitched",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type ApiProduct = {
  id: number;
  name: string;
  slug: string;
  category: Category;
  description: string;
  price: number;
  image_key: string;
};

export type Product = ApiProduct & {
  image: string;
};

const PRODUCT_IMAGES: Record<string, string> = {
  p1,
  p2,
  p3,
  p4,
  p5,
  p6,
  p7,
  p8,
  "cat-fabric": catFabric,
  "cat-unstitched": catUnstitched,
};

export function resolveProductImage(imageKey: string): string {
  return PRODUCT_IMAGES[imageKey] ?? p1;
}

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Sienna Silk Scarf",
    slug: "sienna-silk-scarf",
    category: "New Arrivals",
    description: "Hand-rolled mulberry silk in a warm sienna wash, finished with a tonal fringe.",
    price: 240,
    image_key: "p1",
    image: p1,
  },
  {
    id: 2,
    name: "Bone Cashmere Knit",
    slug: "bone-cashmere-knit",
    category: "Luxury Pret",
    description: "Featherweight grade-A cashmere spun into a softly structured everyday knit.",
    price: 480,
    image_key: "p2",
    image: p2,
  },
  {
    id: 3,
    name: "Onyx Leather Tote",
    slug: "onyx-leather-tote",
    category: "New Arrivals",
    description: "Full-grain onyx leather with hand-painted edges and a suede-lined interior.",
    price: 1290,
    image_key: "p3",
    image: p3,
  },
  {
    id: 4,
    name: "Ivory Pleated Trouser",
    slug: "ivory-pleated-trouser",
    category: "Luxury Pret",
    description: "High-waisted ivory tailoring with a sharp pressed pleat and fluid drape.",
    price: 320,
    image_key: "p4",
    image: p4,
  },
  {
    id: 5,
    name: "Bisque Stoneware Vase",
    slug: "bisque-stoneware-vase",
    category: "Home Accessories",
    description: "Wheel-thrown stoneware in a chalky bisque glaze for quiet interiors.",
    price: 180,
    image_key: "p5",
    image: p5,
  },
  {
    id: 6,
    name: "Petite Linen Shirt",
    slug: "petite-linen-shirt",
    category: "Kidswear",
    description: "Softened European linen cut for little ones with mother-of-pearl buttons.",
    price: 140,
    image_key: "p6",
    image: p6,
  },
  {
    id: 7,
    name: "Noir Embroidered Gown",
    slug: "noir-embroidered-gown",
    category: "Luxury Formals",
    description: "A floor-sweeping noir gown with tonal threadwork at the shoulder and cuff.",
    price: 2400,
    image_key: "p7",
    image: p7,
  },
  {
    id: 8,
    name: "Cream Draped Tunic",
    slug: "cream-draped-tunic",
    category: "Unstitched",
    description: "Uncut cream crepe with a generous drape, ready for made-to-measure tailoring.",
    price: 380,
    image_key: "p8",
    image: p8,
  },
  {
    id: 9,
    name: "M.Luxe Silk Yardage",
    slug: "m-luxe-silk-yardage",
    category: "M.Luxe Fabrics",
    description: "Three metres of sand-washed silk twill woven in small batches for the atelier.",
    price: 390,
    image_key: "cat-fabric",
    image: catFabric,
  },
  {
    id: 10,
    name: "Handwoven Cashmere Bolt",
    slug: "handwoven-cashmere-bolt",
    category: "M.Luxe Fabrics",
    description: "A limited bolt of handwoven cashmere in an undyed oatmeal tone.",
    price: 760,
    image_key: "cat-unstitched",
    image: catUnstitched,
  },
];

export function hydrateProducts(items: ApiProduct[]): Product[] {
  return items.map((item) => ({
    ...item,
    image: resolveProductImage(item.image_key),
  }));
}
