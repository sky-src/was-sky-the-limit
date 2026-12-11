import fs from "node:fs";
import { marked } from "marked";

function readPost(file) {
  const text = fs.readFileSync(`posts/${file}`, "utf8").replaceAll("\r\n", "\n");
  const split = text.indexOf("\n\n");
  const post = { slug: file.replace(".md", ""), html: marked.parse(text.slice(split)) };

  for (const line of text.slice(0, split).split("\n")) {
    const colon = line.indexOf(":");
    post[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return post;
}

const posts = fs.readdirSync("posts")
  .filter((file) => file.endsWith(".md"))
  .map(readPost)
  .sort((a, b) => b.date.localeCompare(a.date));

//AI had been used for debugging the logic of the dark and light mode toggle.

const page = (title, body) => `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="./img/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lexend:wght@100..900&display=swap" rel="stylesheet">
<title>${title}</title>
<link rel="stylesheet" href="style.css">
<main>${body}</main>

  <button class="theme-toggle" aria-label="toggle-color">
    <span class="tog-dark">dark-mode</span>
    <span class="tog-light">light-mode</span></button>
<script>
(function() {
  function readTheme() {
    try {
      return localStorage.getItem('theme');
    } catch {
      return null;
    }
  }
  function writeTheme(value) {
    try {
      localStorage.setItem('theme', value);
    } catch {
    }
  }
  const storedTheme = readTheme();
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = storedTheme === 'dark' || storedTheme === 'light'
    ? storedTheme
    : (prefersDark ? 'dark' : 'light');

  document.documentElement.setAttribute('data-theme', initialTheme);

  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      writeTheme(next);
    });
  }
})();
</script>
</html>`;

fs.mkdirSync("site", { recursive: true });

for (const post of posts) {
  // post maker 
  const body = `<a class="back" href="index.html">sky</a><h1 class="post-title">${post.title}</h1><time class="time">${post.date}</time>${post.html}`;
  fs.writeFileSync(`site/${post.slug}.html`, page(post.title, body));
}

const list = posts
  .map((post) => `<li class="list-blogs"><time>${post.date}</time> - <a href="${post.slug}.html">${post.title}</a></li>`)
  .join("");
// main page maker
fs.writeFileSync("site/index.html", page("What if the sky wasn't the limit?", `
  <a class="github" href="https://github.com/sky-src" target="_blank" >@sky-src</a>
  <a class="email" href="mailto:sky.src.sec@gmail.com" target="_blank" > @sky.src.sec</a>
  <h1 class="heading-main">What if 
  <a class="main-head"> the sky </a> wasn't the limit?</h1>
  <ul>${list}</ul>
`));

if (fs.existsSync("style.css")) fs.copyFileSync("style.css", "site/style.css");