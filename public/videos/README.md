# Homepage background video

Drop the cinematic Kerala clip here and set it in `.env.local`, or upload it from **Admin → Settings → Homepage video**.

| File | Use | Suggested export |
|---|---|---|
| `hero.mp4` | desktop / tablet | 1920×1080, H.264, no audio, 15–25 s loop, about 6–8 MB |
| `hero-mobile.mp4` | phones (≤ 640 px wide) | 720×1280 or 1280×720, H.264, no audio, about 2–3 MB |

```
NEXT_PUBLIC_HERO_VIDEO=/videos/hero.mp4
NEXT_PUBLIC_HERO_VIDEO_MOBILE=/videos/hero-mobile.mp4
```

Suggested shots: backwaters and houseboats at golden hour, paddy fields, tea hills, a waterfall, then the property itself once the owner's new footage arrives.
Only use footage you own or that is licensed for commercial use, and keep the "Representative video" tag until the property's own clip is in.
The photo slides stay as the poster and fallback (slow connections, data saver, reduced motion).
