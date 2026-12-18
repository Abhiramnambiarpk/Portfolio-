# Abhiram Nambiar PK — Portfolio

One-page portfolio built with React and Vite.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
npm run preview  # serve the build locally
```

All text (projects, certifications, achievements and so on) lives in
`src/content.js`, so content updates don't touch layout code.

## Deploying

`.github/workflows/deploy.yml` builds the site and publishes `dist/` to GitHub
Pages on every push to `main`. In the repository settings, set
**Pages → Build and deployment → Source** to **GitHub Actions**.

## Performance notes

The decorative background is built to stay smooth:

- No `filter: blur()` or `backdrop-filter` on large or animated layers; glows are
  soft radial gradients instead.
- Background orbs and the scan beam animate `transform`/`opacity` only.
- The particle canvas uses pre-rendered glow sprites (no `shadowBlur`), batches
  its line strokes, scales motion by frame time, caps device pixel ratio at
  1.5, and pauses when the tab is hidden.
- The mouse spotlight only animates while it's catching up to the pointer and
  is off on touch screens.
- Scroll work is batched into one `requestAnimationFrame` with cached section
  offsets.
- Background animations start only after the intro finishes, and
  `prefers-reduced-motion` turns them off.
