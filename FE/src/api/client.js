/* =========================================================
   API CLIENT — src/api/client.js   (port of js/api.js, now on Axios)
   api("GET", "/auth/me")                → the "data" part of the reply
   api("POST", "/exams", { ... })        → same, with a JSON body
   upload("/uploads/students/preview", formData)
   download("/uploads/students/export", "students.xlsx")
   One Axios instance with two interceptors: the request one adds
   the login token, the response one unwraps { data } / { error }
   and sends you to login when the session expires.
========================================================= */

import axios from "axios";

const TOKEN_KEY = "em_token";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveAuthToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// VITE_API_BASE comes from backend/views/.env.development or .env.production
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "/api"
});

// every request: attach the JWT if we have one
http.interceptors.request.use(function (config) {
  let token = getAuthToken();
  if (token) { config.headers.Authorization = "Bearer " + token; }
  return config;
});

// a token was sent but the server refused it → session is over
function handleExpired() {
  clearAuthToken();
  // public pages (home, login, register...) just carry on logged out
  if (/^\/(admin|invigilator)(\/|$)/.test(window.location.pathname)) {
    // remember this page (e.g. /invigilator/duty/EXM-0001-0001) so login can bring you back
    let here = window.location.pathname + window.location.search;
    window.location.assign("/login?expired=1&next=" + encodeURIComponent(here));
  }
}

// every reply: { data } → data, { error } → Error with that message
http.interceptors.response.use(
  function (res) {
    if (res.config.responseType === "blob") return res;   // downloads keep the whole reply
    return res.data ? res.data.data : undefined;
  },
  async function (error) {
    if (!error.response) {
      throw new Error("Can't reach the server. Make sure the backend is running.");
    }

    let { status, data } = error.response;
    if (status === 401 && error.config.headers.Authorization) { handleExpired(); }

    // a failed download comes back as a Blob, so read the JSON out of it
    if (data instanceof Blob) {
      try { data = JSON.parse(await data.text()); } catch { data = {}; }
    }

    let err = new Error((data && data.error) || "Something went wrong. Please try again.");
    err.status = status;
    throw err;
  }
);

export function api(method, path, body) {
  return http.request({ method: method, url: path, data: body });
}

// file uploads: Axios sets the multipart Content-Type for FormData itself
export function upload(path, formData) {
  return http.post(path, formData);
}

// downloads that need the login token (plain <a href> can't send it)
export function download(path, filename) {
  return http.get(path, { responseType: "blob" }).then(function (res) {
    let url = URL.createObjectURL(res.data);
    let link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  });
}
