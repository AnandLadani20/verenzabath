/* =========================================================
   VERENZA — Products JSON loader
   Fetches assets/json/products.json, normalizes image paths
   and derives a filter category code for each product.
   ========================================================= */

(function () {
  "use strict";

  var FALLBACK_PDF = "assets/pdf/verenza-full-catalog.pdf";

  /* Series prefix -> filter category code.
     NV = Novelle (Designer Towel Rings), LM = Lumora (Premium Towel Rings),
     CS = Cassia (Decorative Towel Hangers), ND = Nordica (Corner & Multipurpose Shelves),
     AV = Aveline (Bath Racks & Holders), CL = Culina (Kitchen Racks & Organizers) */
  function deriveCatCode(series) {
    var s = String(series || "").toUpperCase();
    if (s.indexOf("NV") === 0) return "kv";
    if (s.indexOf("LM") === 0) return "re";
    if (s.indexOf("CS") === 0) return "br";
    if (s.indexOf("ND") === 0) return "ca";
    if (s.indexOf("CL") === 0) return "kt";
    return "bath";
  }

  function fixPath(p) {
    return p ? p.replace("assets/images/products/", "products/") : p;
  }

  window.loadProductsCatalog = function () {
    if (window.__productsPromise) return window.__productsPromise;
    window.__productsPromise = fetch("assets/json/products.json")
      .then(function (res) { return res.json(); })
      .then(function (list) {
        var normalized = list.map(function (p) {
          var images = (p.images && p.images.length ? p.images : [p.image]).map(fixPath);
          var finishImages = p.finishImages
            ? p.finishImages.map(function (f) { return Object.assign({}, f, { image: fixPath(f.image) }); })
            : null;
          return Object.assign({}, p, {
            catCode: deriveCatCode(p.series),
            image: fixPath(p.image),
            images: images,
            pdf: FALLBACK_PDF,
            finishImages: finishImages,
          });
        });
        window.PRODUCTS_JSON = normalized;
        return normalized;
      })
      .catch(function (err) {
        console.error("Failed to load products.json", err);
        window.PRODUCTS_JSON = [];
        return [];
      });
    return window.__productsPromise;
  };
})();
