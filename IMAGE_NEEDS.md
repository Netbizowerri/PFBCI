# Image Replacement Checklist (`IMAGE_NEEDS.md`)

Generated editorial placeholder photography is currently bundled under `src/assets/images/` so the application renders cleanly with zero broken external images. Replace these with official PFBCI photography prior to production launch:

| Usage | File / Route | Recommended Dimensions & Aspect | Subject Required |
|---|---|---|---|
| Hero Campus / Study Hall | `src/content/site.ts` (`hero.image`) & OG Banner (`index.html`) | `1600 x 900 px` (`16:9`, WebP/AVIF + JPG) | Official PFBCI campus building or lecture hall at Egan Igando, Lagos with students studying. |
| President's Portrait | `src/content/leadership.ts` & `src/routes/president/PresidentPage.tsx` | `960 x 1200 px` (`4:5` or `3:4` portrait) | Official formal portrait of **Prof. Samuel Oluwatoyin Ibitoye**. |
| Leadership Portrait | `src/content/leadership.ts` (`LEADERSHIP_TEAM[1]`) | `960 x 1280 px` (`3:4` portrait) | Official formal portrait of **Pastor Dr (Mrs) Abigael Modupe**. |
| Online Learning Feature | `src/content/site.ts` (`onlineLearning.image`) | `1280 x 720 px` (`16:9` landscape) | Live online seminar screenshot or distance-learning student studying with Bible and laptop. |
| College Crest / Logo | `src/components/layout/Header.tsx` & `public/` favicons | SVG + `512 x 512 px` PNG | Official PFBCI crest / logo (currently using a clean geometric Pillar & Flame SVG mark). |
| Branded Social Card (OG) | `public/og-image.jpg` | `1200 x 630 px` | Branded social share graphic featuring college logo, name, and tagline. |
