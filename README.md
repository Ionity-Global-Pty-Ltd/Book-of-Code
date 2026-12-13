# Book of Code

A lightweight, searchable gateway to the chapters of [The Book of Secret Knowledge](https://github.com/trimstray/the-book-of-secret-knowledge) by trimstray and contributors. The chapter index is loaded from the upstream README; chapter links open the original collection on GitHub.

## Run locally

No dependencies or build step are needed. From the repository root, start a static server:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. An internet connection is needed to load the upstream index. If it cannot be loaded, the app offers a retry and a link to the original collection.

## Deploy to GitHub Pages

In the repository's **Settings → Pages**, choose **Deploy from a branch**, select the branch to publish and the `/ (root)` folder, then save. The site uses relative asset paths and works at a GitHub Pages project URL.

The upstream collection is available under the [MIT License](https://github.com/trimstray/the-book-of-secret-knowledge/blob/master/LICENSE.md).
