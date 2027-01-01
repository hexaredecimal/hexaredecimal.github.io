# Twitter Profile — a personal blog built with WebComposer

A personal, Twitter-style profile and microblog made with [WebComposer](https://github.com/gabrieldejesus). `index.html` is the profile page; Home and Feed list published posts newest first, with search, a Media tab and a mobile layout modelled on classic mobile Twitter.

Everything on the page is editable from WebComposer Studio (or directly in the files): identity, avatar, banner, navigation, widgets, footer, posts and pages.

## Run and build

```sh
# open Studio and a live preview (default: http://localhost:8080)
webcomposer serve --dir .

# export the static site into public/
webcomposer build --dir .
```

The build writes plain HTML, CSS, JS, assets and `feed.xml` / `sitemap.xml` into `public/`. Treat `public/` as build output: edits there are overwritten on the next build. (Depending on how WebComposer is installed, the CLI binary may be named `uicomposer`.)

## Configuration map

### Site settings — `uicomposer.toml`

| Key | What it controls |
| --- | --- |
| `title` | Site title (browser tab, feeds) |
| `tagline` | Site tagline |
| `site_url` | Canonical site URL used in feeds/sitemap |
| `admin_user`, `admin_email` | Site author details |
| `home_slug` | Home page slug (`_index` = the profile page) |
| `default_layout` | Default layout for pages/posts |
<<<<<<< HEAD
| `global_css`, `global_js` | Global stylesheet and script |
=======
| `global_css`, `global_js` | Global stylesheets and scripts as comma-separated lists, loaded in order (`highlight.css` before `site.css`, `highlight.min.js` before `code-highlight.js` and `site.js`) |
>>>>>>> b791646 (Publish site update)
| `favicon` | Site favicon |

### Data collections — `data/`

Open these in WebComposer under **Data Collections** (each file also has a description field in Studio).

| Collection | File | Fields | Where it shows up |
| --- | --- | --- | --- |
| **Profile** | `data/profile.json` | `name`, `handle`, `bio`, `location`, `website`, `url`, `joined`, `born`, `avatar`, `logo`, `banner_image`, `banner_kicker`, `banner_title`, `banner_subtitle` | Owner name, handle and avatar across the site; logo in the header; banner image and banner text on the profile page; bio and meta in the sidebar; author on posts |
| **Navigation** | `data/navigation.json` | `label`, `url`, `target`, `icon` | Desktop header menu and the mobile bottom app menu. The Search tab on mobile is added automatically. `icon` is optional and relative to `uploads/` |
| **Stats** | `data/stats.json` | `label`, `value` | Following / Followers / Likes in the stats bar and mobile profile strip. The Posts counter is calculated from published posts |
| **Topics** | `data/topics.json` | `name` | Topic chips in the profile sidebar |
| **Gallery** | `data/gallery.json` | `image`, `alt`, `url` | "Photos and videos" thumbnails in the profile sidebar (each can link to a post) |
| **Recommended reads** | `data/recommended.json` | `name`, `handle`, `initial`, `url` | Items listed in the "Recommended reads" widget in the right sidebar |
| **Sidebar widgets** | `data/widgets.json` | `slot`, `title`, `text`, `action_label`, `href`, `more_label` | Headings, copy, button labels, "View all" link and item button label for the right sidebar. `slot` `recommended` is the recommended reads widget; `slot` `subscribe` is the RSS box |
| **Footer** | `data/footer.json` | `label`, `url`, `target` | Footer links |

Navigation currently points **Home** → `pages/home.html`, **Feed** → `pages/feed.html` and **About** → `index.html` (the profile page).

### Content — `content/`

| File | Output | Purpose |
| --- | --- | --- |
| `content/_index.md` | `index.html` | Profile page: banner, stats bar, profile sidebar, Latest posts, widgets |
| `content/pages/home.md` | `pages/home.html` | Home — intro heading + post feed |
| `content/pages/feed.md` | `pages/feed.html` | Feed — full post list; also handles search and the Media tab |
| `content/pages/about.md` | `pages/about.html` | Long-form About page (layout `plain`), linked from the timeline tabs |
| `content/posts/*.md` | `posts/<slug>.html` | Blog posts. Front matter: `title`, `slug`, `status`, `date`, `author`, `category`, `tags`, `excerpt`, `layout: "post"` |

New posts appear automatically, newest first, on the profile page, Home, Feed and the RSS feed once `status` is `"publish"`.

<<<<<<< HEAD
### Post media

Cards and the Media tab pick up media from the post body:

- **Photos** — Markdown images, e.g. `![alt](uploads/images/photo.svg)`, are extracted into the post card and the Media grid.
- **Video** — HTML5 video in the post, e.g. `<video controls src="uploads/video/clip.mp4" poster="uploads/images/poster.svg"></video>`, shows in the card and as a video tile with a play badge in the Media tab. Video playback starts on click, not automatically.
- **Audio** — `<audio controls src="uploads/songs/note.mp3"></audio>` plays inline in the card but is excluded from the Media tab (the Media tab shows photos and videos only).

Put new media in `uploads/images/`, `uploads/video/` or `uploads/songs/` (or upload through Studio).
=======
### Code blocks and syntax highlighting

Fenced code blocks follow standard Markdown: put the language right after the opening fence.

````markdown
```glang
void main() {
    std::println("Hello, Glang");
}
```
````

WebComposer's Markdown renderer now turns the fence info string into `<pre><code class="language-glang">`, and [highlight.js](https://highlightjs.org/) colours the block in the browser.

- **Bundle** — `assets/js/highlight.min.js` is highlight.js 11.13 with its common language set (Bash, C, C++, C#, CSS, Diff, Go, GraphQL, INI, Java, JavaScript, JSON, Kotlin, Less, Lua, Makefile, Markdown, Objective-C, Perl, PHP, PHP Template, Plain Text, Python, Python REPL, R, Ruby, Rust, SCSS, Shell, SQL, Swift, TypeScript, Visual Basic .NET, WebAssembly, XML, YAML) plus a custom **glang** grammar written from `glang/docs/language-guide.md`.
- **glang** — use ```` ```glang ```` (or the short alias ```` ```g ````). The grammar highlights keywords, built-in and `std::`/`std::Container` types, literals (`true`, `false`, `nullptr`), `[[extern, runtime(...)]]` attributes, `std::`/`Counter::` qualified names and scoped enum members, function calls, decimal and underscore-separated numbers, `pair.0` tuple fields, strings/escapes, character literals, `//` and `/* */` comments, and operators such as `=>`, `->`, `..`, `...`.
- **Plain fallback** — a fence with no language, or with a language that is not in the bundle (for example ```` ```unknownlang ````), is left unhighlighted. There is no auto-detection, so plain blocks stay plain and the browser console stays clean.
- **Theme** — `assets/css/highlight.css` is the GitHub Dark theme. It is loaded before `site.css`, so the existing dark rounded card (`site.css`) frames the highlighted code; long lines scroll horizontally inside the block on mobile.
- **Loader** — `assets/js/code-highlight.js` runs after `highlight.min.js` and highlights each `pre code.language-*` block whose language is registered.

The generated files in `assets/` are committed so a normal WebComposer build needs no Node tooling. If you install/upgrade highlight.js or edit the grammar, rebuild them with:

```sh
npm install
npm run build:highlight
```

The grammar source lives in `scripts/glang.js`; `scripts/highlight-entry.cjs` and `scripts/build-highlight.mjs` bundle it with highlight.js using esbuild and copy the theme. `node_modules/` is not committed.

### Post media

Video and audio posts use the reusable players in `layouts/components/` — a shared `media-player.{html,css,js}` base with `video-player.html` and `audio-player.html` wrappers. Add them to a post with the component shortcode:

```markdown
{{< component "video-player" src="uploads/video/clip.mp4" poster="uploads/images/clip-poster.jpg" label="Clip title" >}}
{{< component "audio-player" src="uploads/songs/note.mp3" artwork="uploads/images/cover.jpg" label="Track title" subtitle="Artist" >}}
```

- **Photos** — Markdown images, e.g. `![alt](uploads/images/photo.svg)`, are extracted into the post card and the Media grid.
- **Video** — shows in the card, on the post page and as a video tile with a play badge in the Media tab. The Twitter-style player has a 16:9 black stage, a poster frame, a centred translucent play/replay button, a duration badge, and bottom controls (play, seek bar, time, mute/volume, playback speed 1×–2×, fullscreen) that auto-hide while playing and return on hover/focus/tap. Video playback starts on click, never automatically, and only one player plays at a time. The `poster` should be a real frame from the video; capture one with ffmpeg:

  ```sh
  ffmpeg -ss 00:00:01 -i uploads/video/clip.mp4 -frames:v 1 -q:v 2 uploads/images/clip-poster.jpg
  ```
- **Audio** — a compact inline player with artwork or an equaliser, title/subtitle, play/pause, seek, time, mute/volume and playback speed. Audio is excluded from the Media tab (the Media tab shows photos and videos only).

Without JavaScript both players fall back to the native `<video controls>` / `<audio controls>` elements. Put new media in `uploads/images/`, `uploads/video/` or `uploads/songs/` (or upload through Studio).
>>>>>>> b791646 (Publish site update)

### Post interactions and comments

Every post card and every full post page has a Twitter-style action bar: comment, repost, like and share.

- **Like / Repost** — click to toggle; the active state is remembered per post in the browser (`localStorage` key `twitter-profile:interactions`), with a count of 1 while active. Click again to undo.
- **Comment** — on a card it opens the post's `#comments` section; on a post page it scrolls to and focuses the reply box. Comments are saved in the browser (`localStorage` key `twitter-profile:comments`), shown with your profile name, handle, avatar and time, and counted on both the card and the post action bar. Replies are limited to 280 characters; the text is rendered as plain text.
- **Share** — uses the device share sheet on mobile when available; otherwise copies the post's absolute link to the clipboard and shows a short toast (or shows the link if copying is blocked).

Because the site is static, likes, reposts and comments live only in the current browser — they are not sent to a server and are not visible to other visitors. The bar and its styles/script live in `layouts/components/tweet-actions.{html,css,js}`.

## Pages and URLs

| URL | Page |
| --- | --- |
| `/index.html` | Profile page (avatar, banner, bio, stats, topics, gallery, latest posts) |
| `/pages/home.html` | Home timeline |
| `/pages/feed.html` | Feed with Posts / Media tabs, search and filters |
| `/pages/feed.html?media=1` | Media tab: grid of photos and videos from matching posts |
| `/pages/feed.html?q=tokens` | Search results for "tokens" (matches title and body text) |
| `/pages/about.html` | About article |
| `/posts/<slug>.html#comments` | A post's comments section (where card comment buttons point) |
| `/feed.xml`, `/sitemap.xml` | RSS feed and sitemap |

On feed pages the timeline tabs switch between Posts, Media and About. The Media tab only shows posts that contain a photo or video; the note above the grid reports how many photos/videos came from how many posts.

## Layout, navigation and mobile behaviour

- **Desktop**: three-column layout (profile sidebar, timeline, widgets). Sidebars stay sticky under the header while the timeline scrolls; on narrower tablet widths the right widgets hide and the profile sidebar remains sticky.
- **Mobile (≤ 820px)**: classic mobile-Twitter treatment — compact top bar with the brand logo and avatar, timeline cards edge to edge, a compact profile header on Home/Feed, and a fixed bottom app menu built from the Navigation collection.
- **Mobile search**: the search form is hidden by default. Tapping **Search** in the bottom menu reveals it in the top bar and hides the brand/avatar; Cancel, or Escape while typing, closes it. Submitting searches `pages/feed.html?q=…`, where the search bar stays visible and can be cleared to return to the full feed.
- **Mobile tab menu**: Home, Search, Feed and About are equal-width buttons with icons from the Navigation collection; the active tab is tinted with the accent colour. The About item opens the profile page.
- **Post action bar**: the comment, repost, like and share buttons sit in an even four-column row under every card and under the article body; the share/reply toast floats above the mobile tab bar.
- **Right widgets**: the "Recommended reads" widget and the subscribe box are rendered from the Sidebar widgets and Recommended reads collections — edit titles, text, links, item button labels and the recommendation items in Studio.

## Project structure

```
uicomposer.toml          site settings
content/                 Markdown pages and posts
data/                    WebComposer data collections (profile, navigation, stats, topics, gallery, recommended, widgets, footer)
<<<<<<< HEAD
layouts/                 page layouts, partials (header, footer, sidebars) and components (tweet-card, post-feed, tweet-actions)
assets/css/site.css      all site styles, including responsive/mobile rules and the post comments section
assets/js/site.js        active nav/tab marking, mobile search, feed filters, Media grid
uploads/                 images, videos and audio used by posts and the profile
public/                  generated static site (ignored by git; do not edit)
```

To customise the look, edit `assets/css/site.css`; the header/menu markup lives in `layouts/partials/header.html` and the card/media markup in `layouts/components/`.
=======
layouts/                 page layouts, partials (header, footer, sidebars) and components (tweet-card, post-feed, tweet-actions, media-player with video-player/audio-player wrappers)
assets/css/site.css      all site styles, including responsive/mobile rules and the post comments section
assets/css/highlight.css highlight.js theme for code blocks (generated by npm run build:highlight)
assets/js/site.js        active nav/tab marking, mobile search, feed filters, Media grid
assets/js/code-highlight.js  highlights fenced code blocks with highlight.js
assets/js/highlight.min.js   highlight.js common bundle + glang grammar (generated by npm run build:highlight)
scripts/                 glang highlight.js grammar and the bundle build script
package.json             npm script/dependencies for rebuilding the highlight.js bundle
uploads/                 images, videos and audio used by posts and the profile
public/                  generated static site (do not edit by hand)
```

To customise the look, edit `assets/css/site.css` (or the theme in `assets/css/highlight.css` if you change the highlight bundle); the header/menu markup lives in `layouts/partials/header.html` and the card/media markup in `layouts/components/`. To teach highlight.js more glang syntax details, edit `scripts/glang.js` and run `npm run build:highlight`.
>>>>>>> b791646 (Publish site update)
