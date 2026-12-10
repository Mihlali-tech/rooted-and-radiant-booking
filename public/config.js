/* ============================================================
   ROOTED & RADIANT — CLIENT CONFIG
   Runtime configuration is loaded dynamically from /api/config
   (backed by server environment variables).
   ============================================================ */

window.CONFIG = {
  API_BASE_URL: "/api",
  STYLIST_EMAIL: "studio@rootedandradiant.co.za",
  GOOGLE_MAPS_API_KEY: "",
  PAYFAST_MODE: "sandbox",
  PAYFAST_MERCHANT_ID: "",
  PAYFAST_MERCHANT_KEY: "",
  PAYFAST_RETURN_URL: `${window.location.origin}/thank-you.html`,
  PAYFAST_CANCEL_URL: `${window.location.origin}/book.html`,
  PAYFAST_NOTIFY_URL: `${window.location.origin}/payfast-notify`,
  BUSINESS_NAME: "Rooted & Radiant",
  BUSINESS_CITY: "Pretoria",
};

window.CONFIG_READY = fetch("/api/config")
  .then((res) => (res.ok ? res.json() : {}))
  .then((remote) => {
    Object.assign(window.CONFIG, {
      STYLIST_EMAIL: remote.stylistEmail || window.CONFIG.STYLIST_EMAIL,
      GOOGLE_MAPS_API_KEY: remote.googleMapsApiKey || "",
      PAYFAST_MODE: remote.payfastMode || "sandbox",
      PAYFAST_MERCHANT_ID: remote.payfastMerchantId || "",
      PAYFAST_MERCHANT_KEY: remote.payfastMerchantKey || "",
      PAYFAST_RETURN_URL: remote.payfastReturnUrl || window.CONFIG.PAYFAST_RETURN_URL,
      PAYFAST_CANCEL_URL: remote.payfastCancelUrl || window.CONFIG.PAYFAST_CANCEL_URL,
      PAYFAST_NOTIFY_URL: remote.payfastNotifyUrl || window.CONFIG.PAYFAST_NOTIFY_URL,
      BUSINESS_NAME: remote.businessName || window.CONFIG.BUSINESS_NAME,
      BUSINESS_CITY: remote.businessCity || window.CONFIG.BUSINESS_CITY,
    });
    return window.CONFIG;
  })
  .catch(() => window.CONFIG);
