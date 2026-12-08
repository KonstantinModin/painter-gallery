# Painter Gallery — Next.js + TypeScript

Mobile-first portfolio for a painter:

- **`/`** — hero (painter's photo, short intro, "View the paintings" button that scrolls down), then the list of paintings (1 column on phones, 2 on tablets, 3 on desktop), newest first
- **`/paintings/[id]`** — details: swipeable photo carousel, title, price, medium/size/year, description, "Enquire" button
- **`/admin`** — password-protected studio page where the painter uploads a new painting **from her phone** (opens camera roll / camera). It goes live immediately.

## Run it

```bash
npm install
echo 'ADMIN_PASSWORD=choose-a-password' > .env.local
npm run dev                  # http://localhost:3000  ·  studio: http://localhost:3000/admin
```

Production: `npm run build && npm start`.

## How "new pictures appear automatically" works

1. The painter opens `/admin` on her phone, picks photos, types title / price / description, taps **Publish**.
2. A Server Action (`app/admin/actions.ts`) saves the images, adds the painting to the catalog and calls `revalidatePath("/")` — the next visitor sees it instantly. No rebuild, no redeploy, no developer.
3. Visitors who already have the gallery open get it too: `components/AutoRefresh.tsx` quietly re-fetches the page every 60 s and when they return to the tab (scroll position is kept).

## Where the data is stored (Firebase)

`lib/storage.ts` is the only file that knows:

| What | Where |
|---|---|
| Catalog | Firestore, collection `paintings` |
| Photos | Cloud Storage, folder `paintings/` (public download-token URLs) |

### Local setup

1. Firebase console → Project settings → Service accounts → **Generate new private key**.
2. Put it on ONE line in `.env.local` (git-ignored):

```
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}
```

The bucket name goes in `lib/constants.ts` (`STORAGE_BUCKET`).

### Deploy (Firebase App Hosting)

1. Fill in `lib/constants.ts` (artist name, contacts, bucket name). Not secret, so it lives in code.
2. `firebase apphosting:secrets:set ADMIN_PASSWORD` — the only secret; `apphosting.yaml` just references it by name.
3. Push the code to GitHub and create the backend in Firebase console → App Hosting (or `firebase apphosting:backends:create`). Every push to the live branch redeploys.
4. Set a budget alert in Google Cloud Billing.

## Project layout

```
app/
  page.tsx                 gallery list
  paintings/[id]/page.tsx  details page
  admin/                   login + upload form + server actions
components/
  ImageCarousel.tsx        CSS scroll-snap carousel (swipe, arrows, dots, keyboard)
  AutoRefresh.tsx          background refresh for open pages
lib/
  storage.ts               Firestore + Cloud Storage adapter
  firebase.ts              Firebase Admin init
  auth.ts                  single-password signed-cookie login
  types.ts, format.ts
```

## Notes

- **Footer contacts:** set Instagram, WhatsApp (digits with country code), Telegram and e-mail in `lib/constants.ts`; empty ones are hidden.
- **Logo:** put `public/logo.svg` (or `.png`) to replace the drawn monogram.
- **Painter's photo:** put it in `public/artist.jpg` (or `.png` / `.webp`) — it's picked up automatically; until then a placeholder shows. Tagline and intro text live in `lib/artist.ts`.

- Uploads accept JPEG, PNG, WebP, AVIF up to 25 MB per submit (`next.config.ts`). Phone photos are large — for faster pages consider resizing on upload with `sharp`, or use Cloudinary.
- Leave **Price** empty to show "Price on request"; tick **Already sold** to show "Sold" and hide the Enquire button.
- Set `CONTACT_EMAIL` in `lib/constants.ts` to enable the Enquire button, `ARTIST_NAME` for the header.
