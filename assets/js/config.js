/* ==========================================================================
   ExpertiseTI — SITE SETTINGS
   Edit this file to update contact details, social links and form endpoints.
   No other file needs to change.
   ========================================================================== */
window.SITE_CONFIG = {

  /* COMPANY NAME.
     Change "name" to rename the company everywhere on the site (menus, texts,
     footer, browser tab titles). "accent" is the end of the name shown in
     orange in the logo text; leave it "" for a single colour.
     Also replace the logo files in assets/img/ (see README, section 8). */
  brand: {
    name: "ExpertiseTI",
    accent: "TI"
  },

  /* Formspree form endpoints (https://formspree.io).
     Create two forms in your Formspree dashboard ("Contact" and "Job applications")
     and paste their endpoints below, e.g. "https://formspree.io/f/abcdwxyz". */
  formspree: {
    contact: "https://formspree.io/f/xnpdekar",
    apply:   "https://formspree.io/f/mljbqyee",
    /* Web design request form. Create a third Formspree form, or paste the
       same link as "contact" to receive these requests in the same inbox. */
    webdesign: "https://formspree.io/f/xoedgoqd"
  },

  /* WEB DESIGN PRICES (Canadian dollars, before taxes).
     Change a number here and it changes everywhere on the site,
     including the estimate shown beside the request form. */
  webdesign: {
    prices: {
      essential: 950,    // "Essential" package
      business:  2450,   // "Business" package
      signature: 4900,   // "Signature" package
      logo:      350,    // logo design option
      language:  400,    // additional language option
      care:      59      // care plan, per month
    }
  },

  /* PRODUCT. Change "name" to rename the product everywhere it appears.
     Paste the product website in "url" to show a "Visit the website" button
     on the Product page; leave "" while it is not public. */
  product: {
    name: "Solansys",
    url:  ""
  },

  /* CV file upload on the application form.
     false = candidates paste a link to their CV, and web design clients paste a link to their logo (works on the free Formspree plan).
     true  = candidates upload a PDF/Word file (requires a paid Formspree plan that includes file uploads). */
  cvUpload: false,

  /* CV UPLOAD TO GOOGLE DRIVE (free).
     Paste the "Web app URL" of the Google Apps Script here (see README, "CV upload").
     When it is set, candidates upload a PDF or Word file (5 MB max.); the file is saved
     in your Google Drive and the application email contains a link to it.
     Leave "" to keep the "link to your CV" field. */
  cvUploadUrl: "",

  /* VISITOR STATISTICS (Cloudflare Web Analytics, free, no cookies).
     Paste the token from the Cloudflare snippet: the long code after "token": */
  analytics: {
    cloudflareToken: "f3c2e2b921c34ec2b626c5c17899e06e"
  },

  /* FREE WEBSITE CHECK-UP (optional).
     The check-up uses Google's free PageSpeed service. Without a key it shares a small public quota
     and can answer "busy" on a popular day. A free Google API key (PageSpeed Insights API) removes that limit. */
  pagespeedKey: "AIzaSyC-0VfY_slZLzOqWjyDZ54g1BtAvU66yws",

  /* "BOOK A CALL" BUTTON.
     Paste the link of your Google Calendar appointment schedule.
     Leave "" to hide the button. */
  bookingUrl: "",

  /* PERSON IN CHARGE OF THE PROTECTION OF PERSONAL INFORMATION (shown on the privacy page).
     Leave name "" to show nothing. */
  privacyOfficer: {
    name:  "",
    title: ""
  },

  /* Public email address shown on the site. */
  email: "info@expertiseti.ca",

  /* PHONE NUMBER — placeholder.
     Leave empty ("") to keep the phone hidden everywhere on the site.
     To display it, enter it here, e.g. "+1 514 000-0000". */
  phone: "",

  /* SOCIAL MEDIA — placeholders.
     Paste the full URL of each company page when it is ready.
     A network left empty ("") is not shown on the site. */
  social: {
    linkedin:  "",   // e.g. "https://www.linkedin.com/company/expertiseti"
    facebook:  "",   // e.g. "https://www.facebook.com/expertiseti"
    instagram: "",   // e.g. "https://www.instagram.com/expertiseti"
    x:         "",   // e.g. "https://x.com/expertiseti"
    youtube:   ""    // e.g. "https://www.youtube.com/@expertiseti"
  }
};
