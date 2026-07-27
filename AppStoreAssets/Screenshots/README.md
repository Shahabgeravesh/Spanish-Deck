# Spanish Deck — App Store Screenshots

## Official sizes used (App Store Connect)

Source: [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications)

| Device set | Display | Size (portrait) | Notes |
|---|---|---|---|
| **iPhone** | 6.9" | **1320 × 2868** | Primary current iPhone size (iPhone 16 Pro Max class) |
| **iPad** | 13" | **2064 × 2752** | Required when the app runs on iPad |

Formats: PNG, no alpha / transparency.

## Sequence (7)

1. Learn Spanish one card at a time — Welcome  
2. Build practical vocabulary — Practice · Learn  
3. Remember more with Recall — Practice · Recall  
4. Read and listen to short stories — Stories list  
5. All six pronouns, night by night — Story detail  
6. Test yourself without hints — Exam  
7. Keep your progress private — Home / progress  

## Folders

```
AppStoreAssets/Screenshots/
  iPhone/          final PNGs (upload these)
  iPad/            final PNGs (upload these)
  sources/         editable HTML per slide
  _raw/            simulator captures
  previews/        contact sheets
  render-appstore.cjs
```

## Rebuild

```bash
cd /Users/shahabgeravesh/habla-app
node AppStoreAssets/Screenshots/render-appstore.cjs
```

## Upload (only after your approval)

Existing ASC session + EAS API key are already configured for this project.  
**Do not run until you explicitly approve replacing the current listing screenshots.**

```bash
cd /Users/shahabgeravesh/habla-app
node AppStoreAssets/Screenshots/upload-to-asc.cjs
```

That script will:
1. Delete existing screenshots in `APP_IPHONE_67` / `APP_IPAD_PRO_3GEN_129` sets  
2. Upload the 7 iPhone + 7 iPad PNGs in order  

It will **not** submit the app for review.
