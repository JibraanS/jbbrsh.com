# jbbrsh.com

The website for jbbrsh. Plain HTML and CSS, built by one small script, served by GitHub Pages from the `docs` folder.

## Change something

Everything the site says lives in `content.json`: the release in the hero, the music wall, videos, live credits, press, bio, press kit and links.

1. Edit `content.json`.
2. Run `node build.mjs` (Node 18 or newer, nothing to install).
3. Commit and push. The site updates in a minute or two.

## New release

Change `hero` in `content.json` (title, line, listen link, video id) and add the release to the top of `music.releases`. Covers go in `docs/assets/img` as `cover-<name>-640.jpg`, `cover-<name>-320.jpg` and the matching `.avif` files.

## Sign-up form

The email sign-up section stays hidden until `signup.action` in `content.json` holds the form address from Kit.

## What is where

- `content.json`: all words and links
- `build.mjs`: turns the content into the pages in `docs`
- `src/site.css`, `src/site.js`: styles and the small script for the video player
- `src/wordmark.json`: the wordmark as a vector path
- `docs/`: the built site. Do not edit `docs/*.html` by hand; the build overwrites them.
