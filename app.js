"use strict";

/*
  Invitation engine for Tapkaro Invites.
  Couple details live in the CONFIG object at the top of index.html.
  You do not need to edit this file for a new client.

  Music: an original phrase on the public-domain pitch set of Raga Bhupali
  (Sa Re Ga Pa Dha). It is synthesised in the browser when a guest taps.
  There is no recording and nothing to license.
*/

var ICONS = {
  haldi: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 30c3 9 29 9 32 0"/><path d="M12 30c2-6 22-6 24 0"/><path d="M24 24V16"/><circle cx="24" cy="13" r="2.2" fill="currentColor" stroke="none"/><path d="M24 11c2-4 6-3.5 6.5-.5"/></svg>',
  mehendi: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 42c8-4 12-12 8-22-3 6-7 8-8 14 0-8 4-14 10-18 6 6 6 20-10 26z"/><path d="M24 30c2 2 2 4 0 6"/></svg>',
  sangeet: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><ellipse cx="17" cy="30" rx="8" ry="4.5"/><path d="M9 30v6c0 2.6 16 2.6 16 0v-6"/><ellipse cx="31" cy="24" rx="8" ry="4.5"/><path d="M23 24v6c0 2.6 16 2.6 16 0v-6"/><path d="M14 16c3 0 3 4 0 4"/><path d="M34 12c3-2 6 1 4 4"/></svg>',
  pheras: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 34h20l-3 8H17z"/><path d="M24 34c0-5 5-7 5-12 0 3.2-1.8 5-3.4 5 1.6-6.5-1.6-12-1.6-12s-3.2 5.5-1.6 12c-1.6 0-3.4-1.8-3.4-5 0 5 5 7 5 12z"/></svg>',
  reception: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 32h28c-1.4 6-6.4 8-14 8s-12.6-2-14-8z"/><path d="M14 32c.8-6 4-8 10-8s9.2 2 10 8"/><path d="M24 24v-6"/><path d="M24 14c1.8 2 2.6 3.6 0 6-2.6-2.4-1.8-4 0-6z"/></svg>',
  diya: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 32h28c-1.4 6-6.4 8-14 8s-12.6-2-14-8z"/><path d="M24 32V22"/><path d="M24 18c1.8 2 2.6 3.6 0 6-2.6-2.4-1.8-4 0-6z"/></svg>'
};

var PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.2"/></svg>';
var CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16.5 3.5 20 8 18.2A8.5 8.5 0 1 0 5 16.5z"/></svg>';
var NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.2" fill="currentColor" stroke="none"/><circle cx="17" cy="16" r="2.2" fill="currentColor" stroke="none"/></svg>';
var WAVES = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h3l4 3V7L7 10H4z"/><path d="M15 9.5a3.5 3.5 0 0 1 0 5"/><path d="M17.5 7a7 7 0 0 1 0 10"/></svg>';
var CHEV_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 6 8 12l6 6"/></svg>';
var CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 6l6 6-6 6"/></svg>';

var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function el(tag, className, text) {
  var node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function safeUrl(value) {
  if (typeof value !== "string") return "";
  var v = value.trim();
  if (!v) return "";
  if (v.indexOf("www.") === 0) v = "https://" + v;
  try {
    var url = new URL(v);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch (err) {
    return "";
  }
  return "";
}

function initial(name) {
  var clean = (name || "").trim();
  return clean ? clean.charAt(0).toUpperCase() : "";
}

function lotusMarkup() {
  var petals = "";
  var rings = [
    { n: 8, rx: 8, ry: 20, cy: 74 },
    { n: 8, rx: 11, ry: 28, cy: 60 }
  ];
  rings.forEach(function (ring) {
    for (var i = 0; i < ring.n; i++) {
      var rot = (360 / ring.n) * i + (ring.ry === 28 ? 22 : 0);
      petals += '<ellipse cx="100" cy="' + ring.cy + '" rx="' + ring.rx + '" ry="' + ring.ry + '" transform="rotate(' + rot + ' 100 100)"/>';
    }
  });
  return '<svg class="lotus" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.15"><circle cx="100" cy="100" r="7"/><circle cx="100" cy="100" r="15"/>' + petals + '<circle cx="100" cy="100" r="84" stroke-width="0.6" opacity="0.75"/><circle cx="100" cy="100" r="92" stroke-width="0.45" opacity="0.45"/></g></svg>';
}

function divider() {
  var d = el("div", "rule");
  d.setAttribute("aria-hidden", "true");
  d.innerHTML = '<span></span><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0l1.8 5.2H15l-4.2 3.2L12.4 14 8 11.1 3.6 14l1.6-5.6L1 5.2h5.2z"/></svg><span></span>';
  return d;
}

function iconEl(name) {
  var span = el("span", "icon");
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = Object.prototype.hasOwnProperty.call(ICONS, name) ? ICONS[name] : ICONS.diya;
  return span;
}

function showConfigError() {
  var p = el("p", "boot-error", "This invitation could not open. In index.html, check CONFIG for a missing comma or a quote mark.");
  document.body.appendChild(p);
}

function buildCover(couple) {
  var rig = document.getElementById("book");
  var shadow = el("div", "sheet sheet-shadow");
  var page = el("div", "sheet sheet-page");
  var glimpse = el("p", "glimpse", "शुभ विवाह");
  glimpse.lang = "hi";
  page.appendChild(glimpse);

  var leaf = el("div", "leaf");
  leaf.id = "leaf";

  var front = el("button", "face front");
  front.type = "button";
  front.id = "open";
  front.setAttribute("aria-label", "Open the invitation. " + couple.bride + " and " + couple.groom + ".");

  var frame = el("div", "cover-frame");
  var spine = el("span", "spine");
  spine.setAttribute("aria-hidden", "true");
  frame.appendChild(spine);
  var blessing = el("p", "blessing", CONFIG.blessing || "");
  blessing.lang = "hi";
  frame.appendChild(blessing);
  var photoUrl = safeUrl(couple.photo);
  if (photoUrl) {
    var img = el("img", "cover-photo");
    img.alt = couple.bride + " and " + couple.groom;
    img.src = photoUrl;
    img.addEventListener("error", function () {
      img.outerHTML = lotusMarkup();
    });
    frame.appendChild(img);
  } else {
    frame.insertAdjacentHTML("beforeend", lotusMarkup());
  }
  var eyebrow = el("p", "eyebrow", "The wedding of");
  var names = el("p", "cover-names");
  names.appendChild(el("span", null, couple.bride));
  names.appendChild(el("span", "amp", "&"));
  names.appendChild(el("span", null, couple.groom));
  var where = el("p", "where", CONFIG.city || "");
  var hint = el("p", "open-hint");
  hint.appendChild(el("span", "pulse"));
  hint.appendChild(document.createTextNode("Tap to open"));
  frame.appendChild(eyebrow);
  frame.appendChild(names);
  frame.appendChild(where);
  frame.appendChild(hint);
  front.appendChild(frame);

  var back = el("div", "face back");
  back.setAttribute("aria-hidden", "true");
  var mark = el("p", "back-mark", initial(couple.bride) + "  &  " + initial(couple.groom));
  var backLine = el("p", "back-line", "You are invited");
  back.appendChild(mark);
  back.appendChild(backLine);

  leaf.appendChild(front);
  leaf.appendChild(back);
  rig.appendChild(shadow);
  rig.appendChild(page);
  rig.appendChild(leaf);
  return front;
}

function buildInvite(couple) {
  var main = document.getElementById("invite");
  var hero = el("section", "hero");
  hero.id = "hero";

  var blessing = el("p", "blessing", CONFIG.blessing || "");
  blessing.lang = "hi";
  var names = el("h1", "hero-names");
  names.appendChild(el("span", null, couple.bride));
  names.appendChild(el("span", "amp", "&"));
  names.appendChild(el("span", null, couple.groom));
  var city = el("p", "hero-city", CONFIG.city || "");

  var tassel = el("button", "tassel idle");
  tassel.type = "button";
  tassel.id = "tassel";
  tassel.setAttribute("aria-label", "Pull the tassel to reveal the wedding date. You can also tap it.");
  var cord = el("span", "cord");
  var head = el("span", "head");
  head.innerHTML = '<svg class="tassel-svg" viewBox="0 0 80 128" aria-hidden="true"><path d="M40 0v28" stroke="currentColor" stroke-width="2" fill="none"/><rect x="27" y="28" width="26" height="14" rx="3" fill="#c6a15a"/><path d="M29 42h22l7 12H22z" fill="currentColor"/><g stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M30 54v46"/><path d="M35 54v54"/><path d="M40 54v60"/><path d="M45 54v54"/><path d="M50 54v46"/></g><g fill="#c6a15a"><circle cx="30" cy="102" r="1.7"/><circle cx="35" cy="110" r="1.7"/><circle cx="40" cy="116" r="1.7"/><circle cx="45" cy="110" r="1.7"/><circle cx="50" cy="102" r="1.7"/></g></svg>';
  head.appendChild(el("span", "tassel-label", "Pull, or tap"));
  tassel.appendChild(cord);
  tassel.appendChild(head);

  var slot = el("div", "reveal-slot");
  var sealWrap = el("div", "seal-wrap");
  var seal = el("div", "seal");
  seal.innerHTML = '<svg class="seal-svg" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="0.6"/><circle cx="60" cy="60" r="28" fill="none" stroke="currentColor" stroke-width="0.8"/></svg>';
  var letters = el("span", "seal-letters", initial(couple.bride) + " · " + initial(couple.groom));
  seal.appendChild(letters);
  var pullHint = el("p", "pull-hint", "Pull the tassel to reveal the date");
  sealWrap.appendChild(seal);
  sealWrap.appendChild(pullHint);

  var wedding = CONFIG.wedding || {};
  var dateBlock = el("div", "date-block");
  dateBlock.id = "date-block";
  dateBlock.setAttribute("aria-hidden", "true");
  dateBlock.appendChild(el("p", "date-kicker", wedding.weekday || ""));
  dateBlock.appendChild(el("p", "date-num", wedding.day || ""));
  dateBlock.appendChild(el("p", "date-month", (wedding.month || "") + " " + (wedding.year || "")));
  var meta = [CONFIG.city, wedding.timeLine].filter(Boolean).join("  ·  ");
  dateBlock.appendChild(el("p", "date-meta", meta));

  slot.appendChild(sealWrap);
  slot.appendChild(dateBlock);

  var more = el("p", "more-hint", "The celebrations");
  more.setAttribute("aria-hidden", "true");

  hero.appendChild(blessing);
  hero.appendChild(names);
  hero.appendChild(city);
  hero.appendChild(tassel);
  hero.appendChild(slot);
  hero.appendChild(more);

  var rest = el("div", "rest");
  rest.id = "rest";
  rest.appendChild(buildIntro(couple));
  rest.appendChild(buildCountdown());
  rest.appendChild(buildEvents());
  rest.appendChild(buildRsvp(couple));
  rest.appendChild(buildFooter());

  main.appendChild(hero);
  main.appendChild(rest);
  return { hero: hero, tassel: tassel, cord: cord, head: head, rest: rest };
}

function buildIntro(couple) {
  var section = el("section", "intro");
  section.appendChild(el("p", "kicker", CONFIG.hostedBy || "Together with their families"));
  section.appendChild(el("p", "parents", couple.brideParents || ""));
  section.appendChild(el("p", "and", "and"));
  section.appendChild(el("p", "parents", couple.groomParents || ""));
  section.appendChild(divider());
  section.appendChild(el("p", "invite-line", CONFIG.inviteLine || ""));
  var full = (couple.brideFull || couple.bride) + " & " + (couple.groomFull || couple.groom);
  section.appendChild(el("p", "child-names", full));
  return section;
}

function buildCountdown() {
  var wrap = el("section", "countdown-wrap");
  var title = el("h2", null, "Until the pheras");
  title.id = "count-label";
  var grid = el("div", "countdown");
  [["cd-days", "Days"], ["cd-hours", "Hours"], ["cd-mins", "Minutes"], ["cd-secs", "Seconds"]].forEach(function (pair) {
    var unit = el("div", "unit");
    var num = el("b", null, "--");
    num.id = pair[0];
    unit.appendChild(num);
    unit.appendChild(el("span", null, pair[1]));
    grid.appendChild(unit);
  });
  wrap.appendChild(title);
  wrap.appendChild(grid);
  return wrap;
}

function buildEvents() {
  var events = Array.isArray(CONFIG.events) ? CONFIG.events : [];
  var section = el("section", "events");
  section.id = "events";
  if (!events.length) return section;

  var head = el("div", "events-head");
  head.appendChild(el("h2", "events-title", "Celebrations"));
  var prev = el("button", "nav-btn");
  prev.type = "button";
  prev.setAttribute("aria-label", "Previous celebration");
  prev.innerHTML = CHEV_L;
  var next = el("button", "nav-btn");
  next.type = "button";
  next.setAttribute("aria-label", "Next celebration");
  next.innerHTML = CHEV_R;
  var dots = el("div", "dots");
  var pager = el("div", "pager");
  pager.appendChild(prev);
  pager.appendChild(dots);
  pager.appendChild(next);
  head.appendChild(pager);

  var hint = el("p", "swipe-hint", "Swipe");
  var scroller = el("div", "scroller");
  scroller.tabIndex = 0;
  scroller.setAttribute("aria-label", "Wedding celebrations");

  events.forEach(function (event, index) {
    var card = el("article", "event-card");
    card.dataset.name = event.name || "Celebration";
    var top = el("div", "card-top");
    top.appendChild(iconEl(event.icon));
    var hi = el("p", "hi", event.nameHi || "");
    hi.lang = "hi";
    top.appendChild(hi);
    card.appendChild(top);
    card.appendChild(el("h3", null, event.name || "Celebration"));
    if (event.detail) card.appendChild(el("p", "detail", event.detail));
    card.appendChild(el("p", "when", event.date || ""));
    card.appendChild(el("p", "time", event.time || ""));
    card.appendChild(divider());
    card.appendChild(el("p", "venue", event.venue || ""));
    card.appendChild(el("p", "address", event.address || ""));
    if (event.note) card.appendChild(el("p", "note", event.note));
    card.appendChild(el("p", "dress-label", "Dress code"));
    var row = el("div", "dress-row");
    var chips = el("span", "chips");
    (event.colours || []).forEach(function (hex) {
      if (typeof hex === "string" && /^#[0-9a-fA-F]{6}$/.test(hex)) {
        var chip = el("i", "chip");
        chip.style.background = hex;
        chips.appendChild(chip);
      }
    });
    row.appendChild(chips);
    row.appendChild(el("span", "dress-text", event.dressCode || ""));
    card.appendChild(row);

    var link = el("a", "directions");
    var pin = el("span");
    pin.setAttribute("aria-hidden", "true");
    pin.innerHTML = PIN;
    link.appendChild(pin);
    link.appendChild(document.createTextNode("Get Directions"));
    var href = safeUrl(event.mapsUrl);
    if (href) {
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.href = "#";
      link.setAttribute("aria-disabled", "true");
    }
    card.appendChild(link);
    scroller.appendChild(card);

    var dot = el("button", "dot");
    dot.type = "button";
    dot.setAttribute("aria-label", event.name || "Celebration " + (index + 1));
    dots.appendChild(dot);
  });

  section.appendChild(head);
  section.appendChild(hint);
  section.appendChild(scroller);
  bindScroller(scroller, prev, next, dots, hint);
  return section;
}

function bindScroller(scroller, prev, next, dots, hint) {
  var cards = Array.prototype.slice.call(scroller.querySelectorAll(".event-card"));
  var dotBtns = Array.prototype.slice.call(dots.querySelectorAll(".dot"));

  function activeIndex() {
    var mid = scroller.scrollLeft + scroller.clientWidth / 2;
    var best = 0;
    var bestDist = Infinity;
    cards.forEach(function (card, i) {
      var center = card.offsetLeft + card.offsetWidth / 2;
      var dist = Math.abs(center - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }

  function paint(i) {
    dotBtns.forEach(function (dot, idx) {
      dot.classList.toggle("on", idx === i);
    });
    prev.disabled = i === 0;
    next.disabled = i === cards.length - 1;
  }

  function go(i) {
    var card = cards[i];
    if (!card) return;
    var left = card.offsetLeft - (scroller.clientWidth - card.offsetWidth) / 2;
    scroller.scrollTo({ left: left, behavior: reduceMotion ? "auto" : "smooth" });
  }

  var ticking = false;
  scroller.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        paint(activeIndex());
        hint.hidden = true;
      });
    }
  }, { passive: true });

  prev.addEventListener("click", function () { go(activeIndex() - 1); });
  next.addEventListener("click", function () { go(activeIndex() + 1); });
  dotBtns.forEach(function (dot, i) {
    dot.addEventListener("click", function () { go(i); });
  });
  scroller.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(activeIndex() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(activeIndex() - 1); }
  });
  paint(0);
}

function buildRsvp(couple) {
  var rsvp = CONFIG.rsvp || {};
  var section = el("section", "rsvp");
  section.appendChild(el("h2", null, rsvp.heading || "Will you join us?"));
  section.appendChild(el("p", "rsvp-copy", "Send a note to the families of " + couple.bride + " and " + couple.groom + "."));
  var link = el("a", "rsvp-btn");
  var icon = el("span");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = CHAT;
  link.appendChild(icon);
  link.appendChild(document.createTextNode(rsvp.button || "RSVP on WhatsApp"));
  var digits = String(rsvp.number || "").replace(/\D/g, "");
  if (digits) {
    link.href = "https://wa.me/" + digits + "?text=" + encodeURIComponent(rsvp.message || "");
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.href = "#";
    link.setAttribute("aria-disabled", "true");
  }
  section.appendChild(link);
  if (rsvp.note) section.appendChild(el("p", "rsvp-note", rsvp.note));
  return section;
}

function buildFooter() {
  var studio = CONFIG.studio || {};
  var footer = el("footer", "footer");
  var p = el("p");
  var line = (studio.line || "Made with love by Tapkaro Invites ✨ Get yours:").trim();
  p.appendChild(document.createTextNode(line + " "));
  var a = el("a", null, studio.handle || "instagram.com/tapkaro.invites");
  a.href = safeUrl(studio.url) || "https://www.instagram.com/tapkaro.invites/";
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  p.appendChild(a);
  footer.appendChild(p);
  return footer;
}

function bindBook(openBtn) {
  var scene = document.getElementById("scene");
  var rig = document.getElementById("book");
  var invite = document.getElementById("invite");
  var leaf = document.getElementById("leaf");
  var done = false;

  function finish() {
    if (done) return;
    done = true;
    scene.classList.add("is-done");
    invite.classList.add("is-shown");
    invite.inert = false;
    invite.removeAttribute("aria-hidden");
    document.documentElement.classList.add("is-open");
    window.setTimeout(function () {
      var music = document.getElementById("music");
      var hero = document.getElementById("hero");
      if (music && hero && !music.classList.contains("is-docked")) {
        hero.appendChild(music);
        music.classList.add("is-docked");
      }
    }, reduceMotion ? 0 : 520);
  }

  openBtn.addEventListener("click", function () {
    if (done || rig.classList.contains("is-opening")) return;
    openBtn.disabled = true;
    if (reduceMotion) {
      finish();
      return;
    }
    rig.classList.add("is-opening");
    var fallback = window.setTimeout(finish, 1700);
    leaf.addEventListener("transitionend", function (e) {
      if (e.propertyName !== "transform") return;
      window.clearTimeout(fallback);
      finish();
    });
  });
}

function bindTassel(parts) {
  var tassel = parts.tassel;
  var cord = parts.cord;
  var head = parts.head;
  var hero = parts.hero;
  var rest = parts.rest;
  var revealed = false;
  var dragging = false;
  var dragged = false;
  var startY = 0;
  var pull = 0;
  var cordBase = 48;

  function setPull(px, animate) {
    var transition = animate ? "transform .45s cubic-bezier(.2,.8,.2,1)" : "none";
    cord.style.transition = transition;
    head.style.transition = transition;
    cord.style.transform = "scaleY(" + (1 + px / cordBase) + ")";
    head.style.transform = "translate3d(0," + px + "px,0)";
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    tassel.classList.remove("idle");
    cord.style.transition = "transform .45s ease";
    head.style.transition = "transform .45s ease";
    cord.style.transform = "";
    head.style.transform = "";
    hero.classList.add("is-revealed");
    rest.classList.add("is-open");
    var dateBlock = document.getElementById("date-block");
    if (dateBlock) dateBlock.removeAttribute("aria-hidden");
    tassel.setAttribute("aria-hidden", "true");
    tassel.tabIndex = -1;
    var wedding = CONFIG.wedding || {};
    var spoken = [wedding.weekday, wedding.day, wedding.month, wedding.year, CONFIG.city].filter(Boolean).join(" ");
    document.getElementById("live").textContent = "The wedding date is " + spoken + ".";
    celebrate();
  }

  tassel.addEventListener("pointerdown", function (e) {
    if (revealed) return;
    dragging = true;
    dragged = false;
    pull = 0;
    startY = e.clientY;
    cordBase = cord.offsetHeight || 48;
    tassel.classList.remove("idle");
    if (tassel.setPointerCapture) tassel.setPointerCapture(e.pointerId);
  });
  tassel.addEventListener("pointermove", function (e) {
    if (!dragging || revealed) return;
    pull = Math.max(0, Math.min(150, e.clientY - startY));
    if (pull > 6) dragged = true;
    setPull(pull, false);
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (revealed) return;
    if (pull > 56) reveal();
    else setPull(0, true);
  }
  tassel.addEventListener("pointerup", endDrag);
  tassel.addEventListener("pointercancel", endDrag);
  tassel.addEventListener("click", function () {
    if (!revealed && !dragged) reveal();
  });
}

function celebrate() {
  if (reduceMotion) return;
  var head = document.querySelector(".head");
  if (!head) return;
  var rect = head.getBoundingClientRect();
  var cx = rect.left + rect.width / 2;
  var cy = rect.bottom - 10;
  var pastel = document.documentElement.getAttribute("data-theme") === "pastel";
  var colors = pastel
    ? ["#e7a0ad", "#f3d0c8", "#d7e4d4", "#f0ddb0", "#fffaf6", "#c47b88"]
    : ["#9a3048", "#e7b3c0", "#f0ddb0", "#fbf6ee", "#c45c74", "#7a1830", "#e6c36a"];
  var root = document.getElementById("petals");
  for (var i = 0; i < 22; i++) {
    var petal = document.createElement("i");
    petal.className = "petal" + (i % 3 === 0 ? " round" : "");
    var dx = (Math.random() * 180 - 90);
    petal.style.left = cx + "px";
    petal.style.top = cy + "px";
    petal.style.background = colors[i % colors.length];
    petal.style.setProperty("--dx", dx + "px");
    petal.style.setProperty("--dy", (90 + Math.random() * 280) + "px");
    petal.style.setProperty("--rot", (Math.random() * 520 - 80) + "deg");
    petal.style.animationDelay = (Math.random() * 0.15) + "s";
    root.appendChild(petal);
  }
  window.setTimeout(function () { root.replaceChildren(); }, 2200);
}

function startCountdown() {
  var wedding = CONFIG.wedding || {};
  var target = new Date(wedding.dateTime || "").getTime();
  var label = document.getElementById("count-label");
  var nodes = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs")
  };
  if (!nodes.days) return;

  function pad(n) { return String(n).padStart(2, "0"); }

  function tick() {
    if (Number.isNaN(target)) {
      label.textContent = wedding.weekday ? wedding.weekday : "The wedding";
      return;
    }
    var diff = target - Date.now();
    if (diff <= 0) {
      nodes.days.textContent = "00";
      nodes.hours.textContent = "00";
      nodes.mins.textContent = "00";
      nodes.secs.textContent = "00";
      label.textContent = "The celebrations have begun";
      return;
    }
    var secs = Math.floor(diff / 1000);
    nodes.days.textContent = pad(Math.floor(secs / 86400));
    nodes.hours.textContent = pad(Math.floor((secs % 86400) / 3600));
    nodes.mins.textContent = pad(Math.floor((secs % 3600) / 60));
    nodes.secs.textContent = pad(secs % 60);
  }
  tick();
  window.setInterval(tick, 1000);
}

/* Original Bhupali phrase. Semitone offsets from Sa, then duration in seconds. */
var PHRASE = [
  [0, 0.34], [2, 0.28], [4, 0.55],
  [2, 0.26], [4, 0.3], [7, 0.62],
  [4, 0.28], [7, 0.32], [9, 0.7],
  [7, 0.36], [4, 0.3], [2, 0.28], [0, 0.8],
  [7, 0.4], [9, 0.36], [7, 0.5],
  [4, 0.32], [2, 0.3], [0, 0.95]
];

function freq(semi) {
  return 392 * Math.pow(2, semi / 12);
}

function playNote(ctx, dest, frequency, time, dur) {
  var osc = ctx.createOscillator();
  var osc2 = ctx.createOscillator();
  var filter = ctx.createBiquadFilter();
  var gain = ctx.createGain();
  osc.type = "sawtooth";
  osc2.type = "triangle";
  osc.frequency.setValueAtTime(frequency, time);
  osc2.frequency.setValueAtTime(frequency * 1.006, time);
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1400, time);
  filter.Q.setValueAtTime(2.1, time);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(0.07, time + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.03, time + dur * 0.55);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc2.start(time);
  osc.stop(time + dur + 0.03);
  osc2.stop(time + dur + 0.03);
}

function createMusic() {
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  var ctx = new AudioCtx();
  var master = ctx.createGain();
  var low = ctx.createBiquadFilter();
  master.gain.value = 0.75;
  low.type = "lowpass";
  low.frequency.value = 2800;
  master.connect(low);
  low.connect(ctx.destination);
  [0, 7].forEach(function (semi) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq(semi) / 2;
    gain.gain.value = 0.03;
    osc.connect(gain);
    gain.connect(master);
    osc.start();
  });
  var stopped = false;
  var timer = 0;
  function loop(startAt) {
    if (stopped) return;
    var t = startAt;
    PHRASE.forEach(function (note) {
      playNote(ctx, master, freq(note[0]), t, note[1]);
      t += note[1] + 0.07;
    });
    var ends = t + 0.4;
    var delay = Math.max(250, (ends - ctx.currentTime - 0.25) * 1000);
    timer = window.setTimeout(function () { loop(ends); }, delay);
  }
  ctx.resume();
  loop(ctx.currentTime + 0.06);
  return {
    ctx: ctx,
    stop: function () {
      stopped = true;
      window.clearTimeout(timer);
      ctx.close().catch(function () {});
    }
  };
}

function bindMusic() {
  if (CONFIG.music === false) return;
  var btn = el("button", "music-btn");
  btn.type = "button";
  btn.id = "music";
  btn.setAttribute("aria-pressed", "false");
  btn.setAttribute("aria-label", "Play festive music");
  btn.innerHTML = NOTE;
  var engine = null;
  btn.addEventListener("click", function () {
    if (engine) {
      engine.stop();
      engine = null;
      btn.classList.remove("is-on");
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", "Play festive music");
      btn.innerHTML = NOTE;
      return;
    }
    try {
      engine = createMusic();
    } catch (err) {
      engine = null;
    }
    if (!engine) {
      btn.setAttribute("aria-label", "Music is unavailable");
      return;
    }
    btn.classList.add("is-on");
    btn.setAttribute("aria-pressed", "true");
    btn.setAttribute("aria-label", "Mute music");
    btn.innerHTML = WAVES;
  });
  document.addEventListener("visibilitychange", function () {
    if (!engine) return;
    if (document.hidden) engine.ctx.suspend();
    else engine.ctx.resume();
  });
  document.body.appendChild(btn);
}

function init() {
  var couple = CONFIG.couple || {};
  couple.bride = couple.bride || "The bride";
  couple.groom = couple.groom || "The groom";
  var openBtn = buildCover(couple);
  var parts = buildInvite(couple);
  bindBook(openBtn);
  bindTassel(parts);
  startCountdown();
  bindMusic();
}

if (typeof CONFIG === "undefined") {
  showConfigError();
} else {
  try {
    init();
  } catch (err) {
    console.error(err);
    showConfigError();
  }
}
