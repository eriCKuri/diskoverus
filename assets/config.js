/* ── Diskover Us site config ─────────────────────────────────────────────
   Photo uploads for traveler reviews use Cloudinary (free tier).
   To enable them, fill in BOTH values below with your Cloudinary details,
   then re-deploy. Until then, reviews still work — just without photos.

   How to get these (2 min):
   1. Make a free account at cloudinary.com
   2. Your "Cloud name" is shown on the dashboard → paste it below.
   3. Settings → Upload → Add upload preset → set "Signing Mode" to
      "Unsigned" → save → copy the preset name below.
──────────────────────────────────────────────────────────────────────── */
window.SITE_CONFIG = {
  cloudinaryCloud:  "",   // e.g. "diskoverus"
  cloudinaryPreset: "",   // e.g. "traveler_photos"

  /* Google Sheet feeds — THE way to edit site content with no redeploys.
     One spreadsheet, two tabs:
       "Content" tab → countries & activities (import content.csv to start)
       "Blog" tab    → blog posts            (import blog.csv to start)
     Publish the sheet (Share → Anyone with link → Viewer), then paste the
     two URLs below. Format: https://opensheet.elk.sh/<sheet-id>/<TabName>
     After this one-time setup: edit the sheet → refresh the site. Done. */
  sheetUrl: "",           // e.g. "https://opensheet.elk.sh/1AbC.../Content"
  blogUrl:  ""            // e.g. "https://opensheet.elk.sh/1AbC.../Blog"
};

/* Small copies of the gallery photos, made by build_light.py. A brand-new photo that
   has no small copy yet falls back to the original. */
window.duThumb = function(src, size){
  var m = /^\/assets\/uploads\/(.+)\.[a-z]+$/i.exec(src || '');
  return m ? 'assets/thumbs/' + m[1] + '-' + size + '.webp' : src;
};
/* Asks for a photo at the size it is really shown (sharper screens get a bit more),
   so phones don't download desktop-size pictures. shown = width on screen, in px. */
window.duImg = function(src, shown){
  src = src || '';
  var need = shown * Math.min(window.devicePixelRatio || 1, 2) * 0.95, sharp = (window.devicePixelRatio || 1) > 1.4;
  if(/^https:\/\/images\.unsplash\.com\//.test(src)){
    var w = [200, 320, 480, 640, 828, 1080].find(function(x){ return x >= need; }) || 1400;
    return src.replace(/([?&]w=)\d+/, '$1' + w).replace(/([?&]q=)\d+/, '$1' + (sharp ? 50 : 60));
  }
  var m = /^(https:\/\/upload\.wikimedia\.org\/.+\/thumb\/.+\/)(\d+)(px-[^\/]+)$/.exec(src);
  if(m){
    var t = [120, 250, 330, 500, 960].find(function(x){ return x >= need; }) || 960;
    return t < +m[2] ? m[1] + t + m[3] : src;
  }
  return window.duThumb(src, need <= 440 ? 400 : need <= 700 ? 640 : 960);
};
window.addEventListener('error', function(e){
  var t = e.target, m = t && t.tagName === 'IMG' && !t.dataset.big && /\/assets\/thumbs\/(.+)-\d+\.webp$/.exec(t.src);
  if(m && window.__galleryItemsP) window.__galleryItemsP.then(function(d){
    var o = (d.items || []).find(function(g){ return g.image.indexOf('/' + m[1] + '.') > -1; });
    if(o){ t.dataset.big = 1; t.src = o.image; }
  });
}, true);
