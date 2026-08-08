/* =========================================================
   VERENZA — Product Detail Page
   Reads ?id= from the URL, finds the product in the JSON
   catalog, and populates the page. Handles the finish
   thumbnail gallery (e.g. 501-GL / 501-RG / 501-BL).
   ========================================================= */

(function ($) {
  "use strict";

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  window.loadProductsCatalog().then(function (catalog) {
    var params = new URLSearchParams(window.location.search);
    var id = parseInt(params.get("id"), 10);
    var product = catalog.find(function (p) { return p.id === id; }) || catalog[0];

    if (!product) {
      $("#pdName").text("Product not found");
      $("#pdDescription").text("This product could not be found. Please return to the products page.");
      return;
    }

    var meta = window.getCategoryMeta(product.catCode);

    document.title = product.name + " — " + product.series + " | Verenza";
    $("#pdPageTitle").text(product.name + " — " + product.series + " | Verenza");
    $("#pdCategory").text(meta.label);
    $("#pdCollectionTag").text(product.collection + " Collection");
    $("#pdName").text(product.name);
    $("#pdSeries").text("Series " + product.series + "  ·  " + product.material + "  ·  " + product.finish);
    $("#pdPrice").text(product.price);
    $("#pdDescription").text(product.description);
    $("#pdWhatsapp").attr(
      "href",
      "https://wa.me/910000000000?text=" +
        encodeURIComponent("Hi, I'm interested in " + product.name + " (Series " + product.series + ")")
    );

    /* Features checklist */
    var $features = $("#pdFeatures");
    (product.features || []).forEach(function (f) {
      $features.append('<li><i class="fa-solid fa-circle-check"></i>' + escapeHtml(f) + "</li>");
    });

    /* Gallery — finish variants (GL/RG/BL) take priority, else plain images[] */
    var gallery = product.finishImages && product.finishImages.length
      ? product.finishImages
      : (product.images || [product.image]).map(function (img) { return { image: img, finish: null }; });

    var $main = $("#pdMainImage");
    $main.attr("alt", product.name).on("load", function () { $main.addClass("is-loaded"); });
    $main.attr("src", gallery[0].image);

    var $thumbs = $("#pdThumbs");
    if (gallery.length > 1) {
      gallery.forEach(function (im, i) {
        var label = im.finish || "View " + (i + 1);
        var $item = $(
          '<div class="pd-thumb-wrap">' +
            '<div class="pd-thumb-item' + (i === 0 ? " is-active" : "") + '" data-src="' + im.image + '">' +
              '<img src="' + im.image + '" alt="' + escapeHtml(product.name) + " - " + escapeHtml(label) + '" loading="lazy" />' +
            "</div>" +
            '<div class="pd-thumb-label">' + escapeHtml(label) + "</div>" +
          "</div>"
        );
        $thumbs.append($item);
      });
      $thumbs.on("click", ".pd-thumb-item", function () {
        var src = $(this).data("src");
        $thumbs.find(".pd-thumb-item").removeClass("is-active");
        $(this).addClass("is-active");
        $main.removeClass("is-loaded").attr("src", src);
      });
    }

    /* Specifications table */
    var $specs = $("#pdSpecs");
    var specs = product.specifications || {};
    Object.keys(specs).forEach(function (key) {
      $specs.append(
        '<div class="pd-spec-row"><span class="k">' + escapeHtml(key) + '</span><span class="v">' + escapeHtml(specs[key]) + "</span></div>"
      );
    });

    /* Related products — same collection */
    var related = catalog
      .filter(function (p) { return p.collection === product.collection && p.id !== product.id; })
      .slice(0, 4);
    var $related = $("#pdRelated");
    if (related.length) {
      $("#pdRelatedHeading").text("More from " + product.collection + " collection");
      related.forEach(function (p) {
        var rMeta = window.getCategoryMeta(p.catCode);
        $related.append(
          '<a href="product.html?id=' + p.id + '" class="product-card">' +
            '<div class="product-thumb"><span class="p-tag">' + rMeta.label + '</span>' +
            '<img src="' + p.image + '" alt="' + escapeHtml(p.name) + '" loading="lazy"></div>' +
            '<div class="product-info"><h3>' + escapeHtml(p.name) + '</h3><span class="code">Series ' + p.series + "</span></div>" +
          "</a>"
        );
      });
    } else {
      $("#pdRelatedSection").hide();
    }

    $(document).trigger("pd:ready");
  });
})(jQuery);
