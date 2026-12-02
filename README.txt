LEO LIGHT - Homepage redesign preview

Files:
- index.html: homepage
- css/style.css: layout and responsive styling
- js/app.js: WooCommerce Store API connection, product cards, search, cart and WhatsApp order
- assets/images/logo-original.png: supplied original logo artwork (unchanged)
- assets/images/hero-track-spotlight.png and hero-slide-*.jpg: generated lighting hero imagery

Preview:
Open index.html in a browser. In a local preview or on a different domain, the WooCommerce API may be blocked by CORS; the page then shows the six selected products from the provided product export, with prices intentionally omitted because that export is historical. On the real leolight.ir domain, the relative Store API path /wp-json/wc/store/v1/products is used so current product data/prices can load from the same origin.

Deployment note:
This is a front-end preview package only. Upload it to a separate test folder on the existing hosting first. Do NOT overwrite WordPress files or change the domain/DNS yet. For production, route the homepage to this front-end only after testing the WooCommerce API, product links, contact information, and WordPress/WooCommerce coexistence with the hosting provider/developer.

The original logo image is used without redrawing. Contact details in this prototype reflect the previously supplied store contact data and should be confirmed before publishing.
