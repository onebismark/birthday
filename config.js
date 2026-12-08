/*
  Everything on this site (text, photos, gallery, song, wishes, secret word) is controlled
  from the dashboard at https://ctrl.lordbismark.me/birthday — nothing to change here.
  Tip: add ?preview=birthday to the link to see how it looks on the day.
*/
(function () {
  var MAIN = "https://lordbismark.me";
  // On lordbismark.me itself, talk to the same address (no extra connection, no cross-site checks).
  var same = /(^|\.)lordbismark\.me$/.test(location.hostname);
  window.BIRTHDAY_API = (same ? "" : MAIN) + "/api/birthday";
  // Resizes dashboard photos to the size they're shown at (and caches them).
  window.BIRTHDAY_IMAGES = (same ? "" : MAIN) + "/_vercel/image";
})();
