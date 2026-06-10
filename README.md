# Signal Sprint

Small mobile-friendly platform game prepared for GitHub Pages deployment.

## Publish on GitHub Pages

1. Create a new GitHub repository.
2. In this folder, initialize git:

```bash
git init
git add .
git commit -m "Initial Signal Sprint"
git branch -M main
git remote add origin https://github.com/<your-name>/<repo-name>.git
git push -u origin main
```

3. In GitHub, open the repository settings and ensure **Pages** is set to **GitHub Actions** as the source.
4. After the workflow finishes, your game will be available at:

```text
https://<your-name>.github.io/<repo-name>/
```

## Local run

```bash
npm run serve
```

Then open `http://127.0.0.1:4173`.
