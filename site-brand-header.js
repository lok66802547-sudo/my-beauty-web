(function () {
  "use strict";

  var BRAND_SELECTOR = "[data-ec-global-brand]";
  var HEADER_SELECTOR = ".balance-header, .site-header, .navbar, body > header, [role='banner']";
  var isShowroom = /^\/skincare(?:\/|$)|^\/skincare-immersive\//.test(location.pathname);
  document.documentElement.dataset.ecPage = isShowroom ? "showroom" : /^(\/|\/index\.html)$/.test(location.pathname) ? "home" : "inner";
  var CANDIDATES = [
    ".nav-brand",
    ".booking-nav-brand",
    ".payment-nav-brand",
    "a.balance-brand",
    "a.skin-journey__wordmark",
    "nav a[href='#']",
    ".site-header .brand",
    "header .brand",
    "header a[href='/index.html']",
    "header a[href='/']",
    "header a[href='#top']",
    "[role='banner'] a[href='#top']"
  ].join(",");
  var HEADER_CANDIDATES = [
    "a.nav-brand",
    "a.booking-nav-brand",
    "a.payment-nav-brand",
    "a.brand",
    "a.balance-brand",
    "a[href='/index.html']",
    "a[href='/']",
    "a[href='#top']"
  ].join(",");

  function brandMarkup(link) {
    link.setAttribute("data-ec-global-brand", "true");
    link.setAttribute("aria-label", "EC BEAUTY 易思美容首頁");
    link.href = "/";
    link.classList.add("ec-global-brand");
    link.innerHTML = "";

    var image = document.createElement("img");
    image.className = "ec-global-brand__logo";
    image.src = "/logo.png?v=20261202";
    image.alt = "";
    image.width = 161;
    image.height = 268;
    image.decoding = "async";

    var name = document.createElement("span");
    name.className = "ec-global-brand__name";
    name.textContent = "EC BEAUTY";

    var subtitle = document.createElement("span");
    subtitle.className = "ec-global-brand__subtitle";
    subtitle.textContent = "易思美容";

    var wordmark = document.createElement("span");
    wordmark.className = "ec-global-brand__wordmark";
    wordmark.appendChild(name);
    wordmark.appendChild(subtitle);

    link.appendChild(image);
    link.appendChild(wordmark);
    var nav = link.closest("nav");
    if (nav) nav.classList.add("ec-branded-nav");
    return link;
  }

  function installBrand() {
    if (!document.body) return;
    if (isShowroom) {
      if (!document.querySelector(".ec-showroom-brand")) {
        var corner = document.createElement("div");
        corner.className = "ec-showroom-brand";
        corner.appendChild(brandMarkup(document.createElement("a")));
        document.body.appendChild(corner);
      }
      return;
    }

    var generated = document.querySelector(".ec-global-header--generated");
    var realHeader = Array.prototype.find.call(
      document.querySelectorAll(HEADER_SELECTOR),
      function (item) { return !item.classList.contains("ec-global-header--generated"); }
    );
    if (generated && realHeader) {
      var realTarget = realHeader.querySelector(HEADER_CANDIDATES);
      if (!realTarget) {
        realTarget = document.createElement("a");
        realTarget.href = "/";
        realHeader.insertBefore(realTarget, realHeader.firstChild);
      }
      brandMarkup(realTarget);
      generated.remove();
      return;
    }

    if (document.querySelector(BRAND_SELECTOR)) return;

    var existing = document.querySelector(CANDIDATES);
    if (existing && existing.tagName === "A") {
      brandMarkup(existing);
      return;
    }

    var header = realHeader || document.querySelector(HEADER_SELECTOR);
    var link = brandMarkup(document.createElement("a"));
    link.href = "/";
    if (header) {
      header.insertBefore(link, header.firstChild);
      return;
    }

    generated = document.createElement("header");
    generated.className = "ec-global-header--generated";
    generated.setAttribute("aria-label", "EC Beauty 品牌導覽");
    generated.appendChild(link);
    document.body.insertBefore(generated, document.body.firstChild);
  }

  function installFooterBrand() {
    document.querySelectorAll("footer").forEach(function (footer) {
      if (footer.querySelector("[data-ec-footer-brand]")) return;
      var host = footer.querySelector(".footer-brand") || footer;
      var oldName = host.querySelector(".brand-name");
      var oldSubtitle = host.querySelector(".brand-sub");
      if (oldName) oldName.remove();
      if (oldSubtitle) oldSubtitle.remove();
      if (host !== footer) {
        Array.from(host.children).forEach(function (child) {
          if (child.tagName === "IMG" || /^(EC\s+BEAUTY|THAI SPA CONCEPT|EC\s+BEAUTY\s*THAI SPA CONCEPT)$/i.test(child.textContent.trim())) child.remove();
        });
      }
      var wrap = document.createElement("div");
      wrap.className = "ec-global-footer-brand";
      wrap.setAttribute("data-ec-footer-brand", "true");
      var link = brandMarkup(document.createElement("a"));
      /* The header check must not mistake the footer for the global header. */
      link.removeAttribute("data-ec-global-brand");
      wrap.appendChild(link);
      host.insertBefore(wrap, host.firstChild);
    });
  }

  function normalizeBrandNames() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.parentElement.closest("script,style,code,pre,textarea")) continue;
      var next = node.nodeValue.replace(/\bEC\s+Beauty\b/gi, "EC BEAUTY");
      if (next !== node.nodeValue) node.nodeValue = next;
    }
  }

  function install() {
    if (!document.body) return;
    installBrand();
    installFooterBrand();
    normalizeBrandNames();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", install, { once: true });
  } else {
    install();
  }

  var scheduled = false;
  var observer = new MutationObserver(function () {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () { scheduled = false; install(); });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}());
