// Skill Nexis Web Development — Week 3: JavaScript + API integration
// Concepts: DOM selection, events, fetch(), async/await, JSON,
// template literals, array methods (map/sort/slice), error handling

const form = document.getElementById("search-form");
const input = document.getElementById("username");
const statusEl = document.getElementById("status");
const profileEl = document.getElementById("profile");
const reposEl = document.getElementById("repos");

async function fetchJSON(url) {
  const res = await fetch(url);
  if (res.status === 404) throw new Error("User not found on GitHub.");
  if (!res.ok) throw new Error(`GitHub API error (${res.status}). Try again later.`);
  return res.json();
}

function renderProfile(user) {
  profileEl.innerHTML = `
    <img src="${user.avatar_url}" alt="${user.login} avatar">
    <div>
      <h2>${user.name || user.login}</h2>
      <a href="${user.html_url}" target="_blank" rel="noopener">@${user.login}</a>
      <p class="bio">${user.bio || "No bio provided."}</p>
      <div class="stats">
        <span><b>${user.public_repos}</b> repos</span>
        <span><b>${user.followers}</b> followers</span>
        <span><b>${user.following}</b> following</span>
      </div>
    </div>`;
  profileEl.classList.remove("hidden");
}

function renderRepos(repos) {
  const top = repos
    .filter((r) => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 6);
  reposEl.innerHTML = top.map((r) => `
    <article class="repo">
      <a href="${r.html_url}" target="_blank" rel="noopener">${r.name}</a>
      <p>${r.description || "No description."}</p>
      <p class="meta">${r.language || "—"} · ★ ${r.stargazers_count} · Updated ${new Date(r.updated_at).toLocaleDateString()}</p>
    </article>`).join("");
}

async function search(username) {
  statusEl.textContent = "Loading…";
  profileEl.classList.add("hidden");
  reposEl.innerHTML = "";
  try {
    const [user, repos] = await Promise.all([
      fetchJSON(`https://api.github.com/users/${username}`),
      fetchJSON(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`),
    ]);
    renderProfile(user);
    renderRepos(repos);
    statusEl.textContent = "";
  } catch (err) {
    statusEl.textContent = err.message;
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = input.value.trim();
  if (username) search(username);
});

// Load Abhi's profile on page open
search(input.value.trim());
