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
    contact: "https://formspree.io/f/YOUR_CONTACT_FORM_ID",
    apply:   "https://formspree.io/f/YOUR_APPLY_FORM_ID",
    /* Web design request form. Create a third Formspree form, or paste the
       same link as "contact" to receive these requests in the same inbox. */
    webdesign: "https://formspree.io/f/YOUR_WEBDESIGN_FORM_ID"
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

  /* Public email address shown on the site. */
  email: "info@expertiseti.ca",

  /* PHONE NUMBER — placeholder.
     Leave empty ("") to keep the phone hidden everywhere on the site.
     To display it, enter it here, e.g. "+1 514 000-0000". */
  phone: "",

  /* SOCIAL MEDIA — placeholders.
     Paste the full URL of each company page when it is ready.
     Empty links are shown as dimmed icons that cannot be clicked.
     Set a network to null to remove its icon completely. */
  social: {
    linkedin:  "",   // e.g. "https://www.linkedin.com/company/expertiseti"
    facebook:  "",   // e.g. "https://www.facebook.com/expertiseti"
    instagram: "",   // e.g. "https://www.instagram.com/expertiseti"
    x:         "",   // e.g. "https://x.com/expertiseti"
    youtube:   ""    // e.g. "https://www.youtube.com/@expertiseti"
  }
};
