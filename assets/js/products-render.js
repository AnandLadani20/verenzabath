/* =========================================================
   VERENZA — Product rendering helpers (editorial cards)
   Builds product / featured cards from the JSON catalog
   (assets/json/products.json via products-json.js)
   ========================================================= */

(function ($) {
  "use strict";

  function productCard(p) {
    var meta = window.getCategoryMeta(p.catCode);
    return (
      '<a href="product.html?id=' + p.id + '" class="product-card filterable-item" data-category="' + p.catCode + '">' +
        '<div class="product-thumb">' +
          '<span class="p-tag">' + meta.label + '</span>' +
          '<img src="' + p.image + '" alt="' + p.name + ' - ' + meta.label + ' | Verenza" loading="lazy">' +
        '</div>' +
        '<div class="product-info">' +
          '<h3>' + p.name + '</h3>' +
          '<span class="code">Series ' + p.series + '</span>' +
        '</div>' +
      '</a>'
    );
  }

  function featCard(p) {
    var meta = window.getCategoryMeta(p.catCode);
    return (
      '<div class="swiper-slide">' +
        '<a class="feat-card" href="product.html?id=' + p.id + '">' +
          '<div class="thumb">' +
            '<img src="' + p.image + '" alt="' + p.name + ' - ' + meta.label + ' | Verenza" loading="lazy">' +
            '<span class="zoom"><i class="fa-solid fa-arrow-up-right"></i></span>' +
          '</div>' +
          '<div class="info">' +
            '<h4>' + p.name + '</h4>' +
            '<span class="code">' + p.series + '</span>' +
          '</div>' +
        '</a>' +
      '</div>'
    );
  }

  var $grid = $("#productGrid");
  var $featured = $("#featuredSwiper");

  if ($grid.length || $featured.length) {
    window.loadProductsCatalog().then(function (catalog) {
      if ($grid.length) {
        $grid.html(catalog.map(productCard).join(""));
      }
      if ($featured.length) {
        var featuredSeries = ["NV-101", "LM-204", "CS-301", "ND-401", "AV-510", "CL-526", "CS-308", "NV-105"];
        var items = featuredSeries
          .map(function (s) { return catalog.find(function (p) { return p.series === s; }); })
          .filter(Boolean);
        $featured.html(items.map(featCard).join(""));
      }
      $(document).trigger("products:ready");
    });
  }

  if (window.GLightbox) {
    GLightbox({ selector: ".glightbox", touchNavigation: true, loop: true });
  }
})(jQuery);
