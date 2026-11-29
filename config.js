/* =====================================================================
   SITE CONFIGURATION — edit everything personal in this ONE file.
   Nothing here is invented: empty strings mean "not provided yet".
   ===================================================================== */
window.SITE_CONFIG = {

  /* ---------- WhatsApp (floating button + contact card) ----------
     International format, digits only, no "+" or spaces.
     Example format: "9617XXXXXXX"  (leave "" until the real number is ready) */
  whatsapp: {
    number: "96170585942",
    display: "+961 70 585 942",
    message: "Hello Asma'a! I came across your portfolio and would love to connect."
  },

  /* ---------- Contact & social links ---------- */
  contact: {
    email: "asmaakhnader@gmail.com",
    instagram: "https://www.instagram.com/by_asmaa_2/",
    instagramHandle: "@by_asmaa_2"
  },

  /* ---------- Background music ----------
     Only these two songs. Playback order of sources:
       1. "src"     — your own licensed audio file in /audio (e.g. "audio/young-and-beautiful.mp3")
       2. "youtube" — the official music video, played through YouTube's embedded player
       3. "link"    — a Spotify link, if neither of the above can play */
  music: {
    tracks: [
      {
        title: "Young and Beautiful",
        artist: "Lana Del Rey",
        src: "",
        youtube: "o_1aF54DO60",   // official video, LanaDelReyVEVO
        link: "https://open.spotify.com/search/Young%20and%20Beautiful%20Lana%20Del%20Rey"
      },
      {
        title: "Night Changes",
        artist: "One Direction",
        src: "",
        youtube: "syFZfO_wfMQ",   // official video, OneDirectionVEVO
        link: "https://open.spotify.com/search/Night%20Changes%20One%20Direction"
      }
    ]
  },

  /* ---------- Photographs ----------
     Put the photos in /images and write the file name, e.g. "images/hero.jpg".
     An empty slot shows an elegant floral placeholder.
     Set hideEmptyGalleryItems to true to remove empty gallery tiles instead. */
  hideEmptyGalleryItems: false,

  /* ---------- Gallery (visual journal) ----------
     Every photo for the dedicated Gallery section, in display order.
     "cat" groups them under the filter buttons. */
  gallery: [
    { src: "images/gallery/01.jpg", alt: "With the finished candy-shop celebration setup", cat: "Celebrations" },
    { src: "images/gallery/02.jpg", alt: "Floral backdrop with draped arches", cat: "Weddings & Bridal" },
    { src: "images/gallery/03.jpg", alt: "Fairy-garden birthday backdrop", cat: "Celebrations" },
    { src: "images/gallery/04.jpg", alt: "Rose-print sweets table", cat: "Tables & Treats" },
    { src: "images/gallery/05.jpg", alt: "Floral welcome sign", cat: "Weddings & Bridal" },
    { src: "images/gallery/06.jpg", alt: "Lavender personalized favors", cat: "Florals & Favors" },
    { src: "images/gallery/07.jpg", alt: "Long garden table setting", cat: "Tables & Treats" },
    { src: "images/gallery/08.jpg", alt: "Bridal shower backdrop with crimson drape", cat: "Weddings & Bridal" },
    { src: "images/gallery/09.jpg", alt: "Fairy-tale party set among the pines", cat: "Celebrations" },
    { src: "images/gallery/10.jpg", alt: "Rose-topped favors and treats", cat: "Florals & Favors" },
    { src: "images/gallery/11.jpg", alt: "Ceremony aisle lined with flowers", cat: "Weddings & Bridal" },
    { src: "images/gallery/12.jpg", alt: "Teddy-bear themed celebration", cat: "Celebrations" },
    { src: "images/gallery/13.jpg", alt: "Monogrammed drink bar with olive branches", cat: "Tables & Treats" },
    { src: "images/gallery/14.jpg", alt: "Bouquet beneath Arabic calligraphy", cat: "Florals & Favors" },
    { src: "images/gallery/15.jpg", alt: "White ceremony backdrop", cat: "Weddings & Bridal" },
    { src: "images/gallery/16.jpg", alt: "Personalized favors by candlelight", cat: "Florals & Favors" },
    { src: "images/gallery/17.jpg", alt: "Bridal shower corner, full view", cat: "Weddings & Bridal" },
    { src: "images/gallery/18.jpg", alt: "Capturing a finished setup on camera", cat: "Celebrations" }
  ],

  /* ---------- Section photos ----------
     "pos" = which part of the photo stays in view when it is cropped (CSS object-position). */
  images: {
    hero: { src: "images/hero.jpg", alt: "Portrait of Asma'a Nader", pos: "50% 30%" },
    aboutPortrait: { src: "images/about-portrait.jpg", alt: "Bouquet in hand, overlooking the valley", pos: "50% 30%" },
    aboutDetail: { src: "images/about-detail.jpg", alt: "Asma'a holding a bouquet in front of the By Asmaa calligraphy wall", pos: "62% 58%" },
    teaching: { src: "images/teaching.jpg", alt: "Art session with children", pos: "50% 40%" },
    biz1: { src: "images/biz-shop-bouquet.jpg", alt: "Bouquet in the shop window", pos: "50% 70%" },
    biz2: { src: "images/biz-wedding-car.jpg", alt: "Wedding car floral arrangement", pos: "50% 30%" },
    biz3: { src: "images/biz-candles.jpg", alt: "Handmade flower candles", pos: "50% 50%" },
    biz4: { src: "images/biz-chocolate.jpg", alt: "Chocolate decoration and styling", pos: "50% 60%" },
    biz5: { src: "images/biz-favors.jpg", alt: "Personalized favors with roses", pos: "50% 50%" },
    biz6: { src: "images/biz-noor-setup.jpg", alt: "Candy-shop themed celebration setup", pos: "50% 50%" },
    photo1: { src: "images/photo-roses-detail.jpg", alt: "Detail of roses and favors", pos: "50% 50%" },
    photo2: { src: "images/photo-drink-bar.jpg", alt: "Drink bar in golden light", pos: "50% 50%" },
    photo3: { src: "images/photo-garden-arch.jpg", alt: "Draped arch in a garden", pos: "50% 50%" },
    photo4: { src: "images/photo-candle-table.jpg", alt: "Candlelit table with red roses", pos: "50% 50%" },
    photo5: { src: "images/photo-petal-garden.jpg", alt: "Flower wall and petals in a garden", pos: "50% 60%" },
    photo6: { src: "images/photo-sweets-table.jpg", alt: "Outdoor sweets table with flowers", pos: "50% 50%" }
  }
};
