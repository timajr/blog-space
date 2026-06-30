const state = {
  user: null,
  token: localStorage.getItem("blogspace_token") || "",
  posts: [],
  authMode: "login",
  pendingEmail: "",
  editingPostId: null
};

const elements = {
  authButton: document.querySelector("#authButton"),
  authModal: document.querySelector("#authModal"),
  authForm: document.querySelector("#authForm"),
  closeAuth: document.querySelector("#closeAuth"),
  toggleAuth: document.querySelector("#toggleAuth"),
  authTitle: document.querySelector("#authTitle"),
  authEyebrow: document.querySelector("#authEyebrow"),
  authSubmit: document.querySelector("#authSubmit"),
  authMessage: document.querySelector("#authMessage"),
  nameField: document.querySelector("#nameField"),
  emailField: document.querySelector("#emailField"),
  passwordField: document.querySelector("#passwordField"),
  codeField: document.querySelector("#codeField"),
  postForm: document.querySelector("#postForm"),
  postMessage: document.querySelector("#postMessage"),
  postGrid: document.querySelector("#postGrid"),
  postTemplate: document.querySelector("#postTemplate"),
  searchInput: document.querySelector("#searchInput"),
  sortSelect: document.querySelector("#sortSelect"),
  featuredTitle: document.querySelector("#featuredTitle"),
  featuredExcerpt: document.querySelector("#featuredExcerpt")
};

function authHeaders() {
  return state.token ? { Authorization: `Bearer ${state.token}` } : {};
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options.headers || {})
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error((data.errors || ["Something went wrong."]).join(" "));
  }
  return data;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

function setMessage(element, text, isSuccess = false) {
  element.textContent = text;
  element.classList.toggle("success", isSuccess);
}

function setEditorMode(post = null) {
  state.editingPostId = post ? post.id : null;
  elements.postForm.querySelector('button[type="submit"]').textContent = post ? "Save changes" : "Publish";
}

function updateAuthUi() {
  if (state.user) {
    elements.authButton.textContent = `Logout (${state.user.name})`;
    elements.postForm.classList.remove("locked");
  } else {
    elements.authButton.textContent = "Sign in";
  }
}

function setAuthMode(mode) {
  state.authMode = mode;
  const isRegister = mode === "register";
  const isVerify = mode === "verify";

  elements.authTitle.textContent = isVerify ? "Confirm email" : isRegister ? "Create account" : "Sign in";
  elements.authEyebrow.textContent = isVerify ? "Check your inbox" : isRegister ? "Join BlogSpace" : "Welcome back";
  elements.authSubmit.textContent = isVerify ? "Verify and sign in" : isRegister ? "Send code" : "Sign in";
  elements.toggleAuth.textContent = isVerify
    ? "Use another email"
    : isRegister
      ? "Already have an account? Sign in"
      : "Need an account? Register";
  elements.nameField.hidden = !isRegister;
  elements.emailField.hidden = isVerify;
  elements.passwordField.hidden = isVerify;
  elements.codeField.hidden = !isVerify;
  elements.authForm.elements.email.required = !isVerify;
  elements.authForm.elements.password.required = !isVerify;
  elements.authForm.elements.code.required = isVerify;
  elements.authForm.elements.password.autocomplete = isRegister ? "new-password" : "current-password";
  setMessage(elements.authMessage, "");
}

function openAuth(mode = "login") {
  setAuthMode(mode);
  elements.authModal.showModal();
}

function filteredPosts() {
  const query = elements.searchInput.value.trim().toLowerCase();
  let posts = [...state.posts];

  if (query) {
    posts = posts.filter((post) => {
      const haystack = [post.title, post.excerpt, post.content, post.authorName, ...(post.tags || [])].join(" ").toLowerCase();
      return haystack.includes(query);
    });
  }

  if (elements.sortSelect.value === "oldest") {
    posts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else if (elements.sortSelect.value === "title") {
    posts.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return posts;
}

function renderPosts() {
  const posts = filteredPosts();
  elements.postGrid.innerHTML = "";

  if (state.posts[0]) {
    elements.featuredTitle.textContent = state.posts[0].title;
    elements.featuredExcerpt.textContent = state.posts[0].excerpt;
  }

  if (!posts.length) {
    elements.postGrid.innerHTML = '<p class="message">No posts found.</p>';
    return;
  }

  posts.forEach((post) => {
    const card = elements.postTemplate.content.firstElementChild.cloneNode(true);
    const content = card.querySelector(".content");
    const readButton = card.querySelector(".read-button");

    card.querySelector(".post-meta").textContent = `${post.authorName} - ${formatDate(post.createdAt)}`;
    card.querySelector("h3").textContent = post.title;
    card.querySelector(".excerpt").textContent = post.excerpt;
    content.textContent = post.content;
    card.querySelector(".tags").innerHTML = (post.tags || [])
      .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
      .join("");

    readButton.addEventListener("click", () => {
      const isHidden = content.hidden;
      content.hidden = !isHidden;
      readButton.textContent = isHidden ? "Hide blog" : "Read blog";
    });

    if (state.user && post.authorId === state.user.id) {
      const editButton = document.createElement("button");
      editButton.className = "read-button";
      editButton.type = "button";
      editButton.textContent = "Edit";
      editButton.addEventListener("click", () => {
        elements.postForm.elements.title.value = post.title;
        elements.postForm.elements.excerpt.value = post.excerpt;
        elements.postForm.elements.tags.value = (post.tags || []).join(", ");
        elements.postForm.elements.content.value = post.content;
        setEditorMode(post);
        setMessage(elements.postMessage, `Editing "${post.title}".`, true);
        location.hash = "#write";
      });
      card.append(editButton);
    }

    elements.postGrid.append(card);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadSession() {
  if (!state.token) return updateAuthUi();
  try {
    const data = await api("/api/me");
    state.user = data.user;
    if (!state.user) {
      localStorage.removeItem("blogspace_token");
      state.token = "";
    }
  } catch {
    localStorage.removeItem("blogspace_token");
    state.token = "";
  }
  updateAuthUi();
}

async function loadPosts() {
  const data = await api("/api/posts");
  state.posts = data.posts;
  renderPosts();
}

elements.authButton.addEventListener("click", async () => {
  if (!state.user) return openAuth("login");
  await api("/api/logout", { method: "POST", body: "{}" });
  state.user = null;
  state.token = "";
  localStorage.removeItem("blogspace_token");
  updateAuthUi();
});

elements.closeAuth.addEventListener("click", () => elements.authModal.close());
elements.toggleAuth.addEventListener("click", () => {
  state.pendingEmail = "";
  setAuthMode(state.authMode === "login" ? "register" : "login");
});

elements.authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(elements.authForm);
  const payload = Object.fromEntries(formData.entries());
  const endpoint =
    state.authMode === "verify" ? "/api/verify-registration" : state.authMode === "register" ? "/api/register" : "/api/login";

  if (state.authMode === "verify") {
    payload.email = state.pendingEmail;
  }

  try {
    const data = await api(endpoint, {
      method: "POST",
      body: JSON.stringify(payload)
    });

    if (data.pendingVerification) {
      state.pendingEmail = data.email;
      elements.authForm.elements.code.value = "";
      setAuthMode("verify");
      setMessage(elements.authMessage, data.message, true);
      return;
    }

    state.user = data.user;
    state.token = data.token;
    localStorage.setItem("blogspace_token", data.token);
    elements.authForm.reset();
    elements.authModal.close();
    updateAuthUi();
    setMessage(elements.postMessage, `You are signed in as ${data.user.name}.`, true);
  } catch (error) {
    setMessage(elements.authMessage, error.message);
  }
});

elements.postForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!state.user) {
    openAuth("login");
    setMessage(elements.postMessage, "Please sign in before publishing.");
    return;
  }

  const payload = Object.fromEntries(new FormData(elements.postForm).entries());
  try {
    const endpoint = state.editingPostId ? `/api/posts/${state.editingPostId}` : "/api/posts";
    await api(endpoint, {
      method: state.editingPostId ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    elements.postForm.reset();
    setMessage(
      elements.postMessage,
      state.editingPostId ? "Updated. Your changes are now in the public feed." : "Published. Your blog is now in the public feed.",
      true
    );
    setEditorMode();
    await loadPosts();
    location.hash = "#feed";
  } catch (error) {
    setMessage(elements.postMessage, error.message);
  }
});

document.querySelector("[data-auth-link]").addEventListener("click", (event) => {
  if (!state.user) {
    event.preventDefault();
    openAuth("login");
  }
});

elements.searchInput.addEventListener("input", renderPosts);
elements.sortSelect.addEventListener("change", renderPosts);

loadSession();
loadPosts().catch((error) => {
  elements.postGrid.innerHTML = `<p class="message">${escapeHtml(error.message)}</p>`;
});
