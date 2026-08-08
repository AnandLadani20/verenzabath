/* =========================================================
   VERENZA — Product Category Metadata
   The product catalog itself now loads from
   assets/json/products.json (see products-json.js).
   Categories:
     kv   -> Designer Towel Rings
     re   -> Premium Towel Rings
     br   -> Decorative Towel Hangers
     ca   -> Corner & Multipurpose Shelves
     bath -> Bath Racks & Holders
     kt   -> Kitchen Racks & Organizers
   ========================================================= */

window.PRODUCT_CATEGORIES = [
  { key: "kv",   label: "Designer Towel Rings",        desc: "Sleek wall-mounted rings finished in mirror-polished stainless steel." },
  { key: "re",   label: "Premium Towel Rings",         desc: "Elegant oval-base rings engineered for everyday durability." },
  { key: "br",   label: "Decorative Towel Hangers",    desc: "Statement hangers that blend artistic design with function." },
  { key: "ca",   label: "Corner & Multipurpose Shelves", desc: "Space-saving corner shelves for shower and vanity areas." },
  { key: "bath", label: "Bath Racks & Holders",        desc: "Towel racks, paper holders, robe hooks and accessory sets." },
  { key: "kt",   label: "Kitchen Racks & Organizers",  desc: "Heavy-duty stainless steel racks for modern kitchens." },
];

window.getCategoryMeta = function (key) {
  return window.PRODUCT_CATEGORIES.find((c) => c.key === key) || { key, label: key, desc: "" };
};
