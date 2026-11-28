# Bella's Brick Oven

An arcade English-conversation pizzeria game inspired by *Papa's Pizzeria*. Talk with customers in English before taking their order and serving their fresh handmade pizza!

## Play on GitHub Pages (Open & Play)

This project is pre-configured with relative asset paths (`base: './'`) and an automatic GitHub Actions deployment workflow (`.github/workflows/deploy.yml`).

1. Push this repository to GitHub (on `main` or `master`).
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Wait ~1 minute for the **Deploy to GitHub Pages** workflow to finish, then open your live `https://<your-username>.github.io/<repo-name>/` URL and play!

## Run Locally

```bash
npm install
npm run dev
```

## Build Static Bundle

```bash
npm run build
```

The static files are generated in `dist/` with relative asset paths so they can be hosted on any static server or subpath.
