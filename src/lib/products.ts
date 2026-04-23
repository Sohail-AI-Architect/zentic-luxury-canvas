import p1 from "@/assets/p1.jpg";
import p2 from "@/assets/p2.jpg";
import p3 from "@/assets/p3.jpg";
import p4 from "@/assets/p4.jpg";
import p5 from "@/assets/p5.jpg";
import p6 from "@/assets/p6.jpg";
import p7 from "@/assets/p7.jpg";
import p8 from "@/assets/p8.jpg";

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

export type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  category: Category;
};

export const PRODUCTS: Product[] = [
  { id: "1", name: "Sienna Silk Scarf", price: 240, image: p1, category: "New Arrivals" },
  { id: "2", name: "Bone Cashmere Knit", price: 480, image: p2, category: "Luxury Pret" },
  { id: "3", name: "Onyx Leather Tote", price: 1290, image: p3, category: "New Arrivals" },
  { id: "4", name: "Ivory Pleated Trouser", price: 320, image: p4, category: "Luxury Pret" },
  { id: "5", name: "Bisque Stoneware Vase", price: 180, image: p5, category: "Home Accessories" },
  { id: "6", name: "Petite Linen Shirt", price: 140, image: p6, category: "Kidswear" },
  { id: "7", name: "Noir Embroidered Gown", price: 2400, image: p7, category: "Luxury Formals" },
  { id: "8", name: "Cream Draped Tunic", price: 380, image: p8, category: "Unstitched" },
];
