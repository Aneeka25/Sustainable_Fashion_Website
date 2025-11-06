import productsData from "../../assets/sustainable_products_dataset_3000.json";
import axios from "axios";

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  material: string;
  certification: string;
  badges: string;
  imageUrl: string;
  greenIndex: number;
};

// Compute sustainability score (Green Index)
function computeGreenIndex(row: any): number {
  let score = 0;
  const mat = (row.material || "").toLowerCase();
  const cert = (row.certification || "").toLowerCase();
  const badges = (row.badges || "").toLowerCase();

  if (mat.includes("organic")) score += 3;
  if (mat.includes("recycled") || mat.includes("hemp") || mat.includes("tencel")) score += 3;
  if (cert.includes("fair") || cert.includes("gots")) score += 2;
  if (badges.includes("eco") || badges.includes("durable") || badges.includes("sustainable")) score += 2;

  return Math.min(score, 10);
}

function normalizeGreenIndex(value: any, fallbackRow: any): number {
  // Prefer dataset-provided value if present
  const v = value !== undefined && value !== null ? Number(value) : NaN;
  if (!Number.isNaN(v)) {
    // Clamp to 0..10 and round to nearest integer if it looks like an int scale
    const clamped = Math.max(0, Math.min(10, v));
    return clamped;
  }
  // Fallback to heuristic
  return computeGreenIndex(fallbackRow);
}

// Assign Unsplash image by category
function getCategoryImage(category: string, i: number): string {
  const base = "https://source.unsplash.com/800x1000/?";
  const c = category?.toLowerCase() || "";
  if (c.includes("dress")) return `${base}sustainable-dress,fashion,model&sig=${i}`;
  if (c.includes("jacket")) return `${base}eco-jacket,streetwear,fashion&sig=${i}`;
  if (c.includes("shoe")) return `${base}sustainable-shoes,footwear,fashion&sig=${i}`;
  if (c.includes("pants")) return `${base}sustainable-pants,trousers,eco&sig=${i}`;
  if (c.includes("skirt")) return `${base}sustainable-skirt,eco-fashion&sig=${i}`;
  if (c.includes("bag")) return `${base}sustainable-bag,accessory,eco&sig=${i}`;
  if (c.includes("coat")) return `${base}sustainable-coat,outerwear,fashion&sig=${i}`;
  if (c.includes("hoodie")) return `${base}sustainable-hoodie,streetwear,eco&sig=${i}`;
  return `${base}sustainable-fashion,model,eco&sig=${i}`;
}


let CACHE: Product[] = [];
const RECO_API_BASE = "http://localhost:8000"; // FastAPI service base URL

// Curated images to ensure at least 10 nice visuals regardless of category mapping
const CURATED_IMAGES: string[] = [
  "https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520975922284-9d06a1f43f9e?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520975867597-0f1d5f6f5c4b?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1542060748-10c28b62716b?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520975633463-4b9b9d0f2a0a?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520975764288-9d0e3d2b2a2b?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1475180098004-ca77a66827be?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520975759325-1a52a1401968?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1514996937319-344454492b37?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1548767797-d8c844163c4c?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520975918311-1f8f6a73f2f5?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1540574163026-643ea20ade25?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520975922284-1a24e9021a77?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1520975867597-6a9a6d1adbb8?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1516826957135-700dedea698c?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1503342217505-b0a15cf70489?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1548705085-101177834f46?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop",
];

export async function fetchProducts(): Promise<Product[]> {
  if (CACHE.length) return CACHE;

  const products = (productsData as any[])
    .filter((r) => r.product_id)
    .slice(0, 500)
    .map((r, i) => ({
      id: r.product_id,
      name: r.raw_text || "Sustainable Product",
      brand: r.brand || "Unknown Brand",
      category: r.category || "General",
      material: r.material || "",
      certification: r.certification || "",
      badges: r.badges || "",
      imageUrl: CURATED_IMAGES[i % CURATED_IMAGES.length] || getCategoryImage(r.category, i),
      greenIndex: normalizeGreenIndex(r.greenIndex ?? r.green_index, r) ,
    }));

  CACHE = products;
  console.log("✅ Loaded products:", products.length);
  return products;
}

// Recommendation system (based on similarity)
export async function getRecommendations(id: string): Promise<Product[]> {
  const data = await fetchProducts();
  // Try server-side BERT recommendations first
  try {
    const { data: res } = await axios.post(`${RECO_API_BASE}/recommend`, {
      productId: id,
      topK: 6,
    });
    if (res && Array.isArray(res.recommendations)) {
      const ids = new Set<string>(res.recommendations.map((r: any) => String(r.id)));
      const recs = data.filter((p) => ids.has(p.id) && p.id !== id).slice(0, 6);
      if (recs.length) return recs;
    }
  } catch (e) {
    // Silent fallback below
  }

  // Fallback: simple metadata similarity
  const base = data.find((p) => p.id === id);
  if (!base) return data.slice(0, 6);
  const score = (a: Product, b: Product) => {
    let s = 0;
    if (a.category === b.category) s += 3;
    if (a.material === b.material) s += 2;
    if (a.certification === b.certification) s += 2;
    return s;
  };
  return data
    .filter((p) => p.id !== id)
    .map((p) => ({ ...p, sim: score(p, base) }))
    .sort((a, b) => (b as any).sim - (a as any).sim)
    .slice(0, 6);
}
