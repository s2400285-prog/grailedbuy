# GRAILEDBUY — Everyday pieces. Elevated.

Updated responsive HTML/CSS/JavaScript storefront. All 12 supplied images are included locally. No npm install or build step required.

## Open in VS Code
1. Extract `grailedbuy-v4.zip`.
2. Open the extracted `grailedbuy` folder in VS Code.
3. Install Live Server, right-click `index.html`, and select **Open with Live Server**.

## 1. Upload photos and edit products without code
1. Start Live Server and open `editor.html` (right-click > Open with Live Server).
2. Choose a product, or click New product. Enter the name, category, price, stock and description.
3. Use the Photo 1–5 file selectors to upload JPG, PNG, WebP or AVIF images. Photo 1 is the cover; empty slots are ignored. The existing shoulder bag retains all seven photos.
4. Click Apply changes. Repeat for other products if needed.
5. Click Download catalog.js. Replace the original `catalog.js` in your project with the downloaded file (rename it if the browser adds a suffix).
6. Refresh the storefront and redeploy to publish the changes.

The editor creates a replacement JavaScript file with new photos embedded as compressed image data. It does not update a deployed site automatically, and it is not a password-protected admin dashboard. For large catalogs, prefer separate image files in assets/products/. Keep editor.html, editor.js and editor.css local and exclude them when publishing if you do not want the editor publicly accessible.

### Alternative: add more photos to the same product by editing code
Copy the photos into `assets/products/`. Open `catalog.js`, find `PRODUCTS` at the top, and add the new file paths inside the existing product's `images` array. The first image is the main photo. Each item in `PRODUCTS` is one listing, no matter how many photos it has.

```js
images: [
  'assets/products/shoulder-bag-front.webp',
  'assets/products/shoulder-bag-back.webp',
  'assets/products/my-new-photo.jpg',
],
```

The photo count, thumbnail buttons, previous/next arrows, keyboard arrows and touch swipe update automatically. Keep the existing photo paths if you want to retain those views. Use the exact filename (including extension and capitalization).

## 2. Change product name, price and quantity
At the top of `catalog.js`, edit the first product's `name`, `price`, `stock` and `description`. Price is a number in PHP, without a currency symbol. The first listing is Dior Vintage Spell out Pochette Bag, priced at PHP 25,000 with stock set to 1. Its seven photos are preserved. The date, condition, provenance, material and rarity details are seller-supplied; independently verify authenticity and confirm the measurement unit before publication. The add-to-bag button activates automatically when a valid price and positive stock are set; zero stock displays Sold Out. Do not enter sample values on a live store.

## 3. Add another product
Copy this example into the `PRODUCTS` array after the existing listing and change every relevant value. The example intentionally has no price or stock yet.

```js
{
  id: 'another-bag', // unique ID, never reuse an existing one
  name: 'Your product name',
  category: 'bags', // bags, shirts, or accessories
  price: null, // your actual PHP price
  stock: null, // your actual stock quantity
  isNew: true,
  description: 'Your actual product description.',
  images: [
    'assets/products/your-photo-1.webp',
    'assets/products/your-photo-2.webp',
    '', // optional photo 3
    '', // optional photo 4
    '', // optional photo 5
  ],
},
```

## 4. Coming Soon
The first uploaded photo is `assets/products/coming-soon.webp`. It is a collection teaser in the `UPCOMING` array, not a second sale product. Edit that array to change/add teaser photos. Keep `upcoming: true, price: null, stock: 0` until release. Move a confirmed product into `PRODUCTS` to list it for sale, with its actual name, price and stock. Update `STORE.releaseAnnouncement` for release announcements.

## 5. Change category images, hero and logo
In `index.html`, edit image `src` and `alt` attributes. The current paths are:

- Bags: `assets/images/category-bags.webp` (also used in hero)
- Shirts: `assets/images/category-shirts.webp`
- Accessories: `assets/images/category-accessories.webp`
- Logo: `assets/images/logo.webp` (cropped from the supplied logo to remove surrounding blank space; full original at `assets/images/logo-original.webp`)

The category and hero photographs illustrate the categories and are not additional inventory. The supplied shirt photo has a visible stock-image watermark; it is included unchanged for preview only. Replace with a licensed or original photo before publishing, and verify permission for all imagery. No brand affiliation or independently verified authenticity is asserted by the listing.

## 6. Contacts and publishing
Instagram is the only contact channel. `STORE.instagram` in `catalog.js` is set to https://www.instagram.com/grailedbuy. Customers add available items to the bag, optionally copy the order summary, click Checkout on Instagram, then use Message and paste or type their order. The profile opens in a new tab; the site does not send any message automatically, collect payments or mark orders as confirmed. The cart remains saved on the device. The Google Maps link in `index.html` shows Bacolod City only, not a specific physical store.

To deploy through Vercel, push the project files to GitHub, import the repository, select the Other framework preset, and leave the build command unset. The project root should contain `index.html`. No build dependencies or environment variables are required.

## Features and limits
Responsive storefront, sidebar menu, search, category filtering, multi-photo product detail, local shopping bag, stock limit, upcoming previews and empty collections. This is still a static front-end: Instagram inquiry checkout only; no automated order placement, payments, customer authentication, or server-side inventory. Confirm availability, shipping, and payment manually on Instagram. The local editor is not a live online admin dashboard. Verify all real product details and photo rights before public release.
