import { store } from "../store.js";
import { getSpecies } from "../data/species.js";
import { plantArt } from "../art.js";
import { icon, esc, toast } from "../ui.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function authScreen() {
  let mode = store.hasAccount() ? "signin" : "signup"; // signup | signin
  let showPw = false;

  function body() {
    const signingIn = mode === "signin";
    return `
      <div class="auth__art" aria-hidden="true">
        <div class="auth__glow"></div>
        ${plantArt(getSpecies("monstera"), { vignette: false })}
      </div>

      <div class="auth__head">
        <span class="eyebrow">${signingIn ? "Welcome back" : "Create your account"}</span>
        <h1>${signingIn ? "Good to see<br/>you again." : "Your garden,<br/><em>everywhere.</em>"}</h1>
        <p>${signingIn
          ? "Sign in to pick up where you left off."
          : "One account for your plants, scans and care plans."}</p>
      </div>

      <div class="segmented auth__tabs" role="tablist">
        <button data-mode="signup" class="${signingIn ? "" : "on"}" role="tab" aria-selected="${!signingIn}">Sign up</button>
        <button data-mode="signin" class="${signingIn ? "on" : ""}" role="tab" aria-selected="${signingIn}">Sign in</button>
      </div>

      <form class="auth__form" id="auth-form" novalidate>
        ${signingIn ? "" : `
        <div class="field">
          <label for="au-name">Your name</label>
          <div class="input-group"><span class="icon">${icon("users")}</span>
            <input class="input" id="au-name" name="name" autocomplete="name" placeholder="Alex" maxlength="40" value="${esc(store.s.account.name || store.s.profile.name || "")}" />
          </div>
        </div>`}
        <div class="field">
          <label for="au-email">Email</label>
          <div class="input-group"><span class="icon">${icon("mail")}</span>
            <input class="input" id="au-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" value="${esc(store.s.account.email || "")}" />
          </div>
        </div>
        <div class="field">
          <label for="au-pass">Password</label>
          <div class="input-group auth__pw"><span class="icon">${icon("lock")}</span>
            <input class="input" id="au-pass" name="password" type="${showPw ? "text" : "password"}" autocomplete="${signingIn ? "current-password" : "new-password"}" placeholder="${signingIn ? "Your password" : "At least 6 characters"}" />
            <button type="button" class="auth__peek" id="au-peek" aria-label="${showPw ? "Hide password" : "Show password"}">${icon("eyes")}</button>
          </div>
        </div>

        ${signingIn ? `<p class="tiny muted" style="margin:-4px 0 12px">Your account lives on this device. Sign in with the password you chose.</p>` : `
        <label class="auth__terms">
          <input type="checkbox" id="au-terms" />
          <span>I agree to the <a href="privacy.html" target="_blank" rel="noopener">privacy policy</a> and terms of use.</span>
        </label>`}

        <p class="auth__error" id="au-error" role="alert"></p>

        <button class="btn btn--lg btn--block btn--glow" type="submit" id="au-submit">
          ${icon(signingIn ? "arrow" : "sparkles")} ${signingIn ? "Sign in" : "Create account"}
        </button>
      </form>

      <div class="auth__alt">
        <span class="auth__rule"></span>
        <a class="btn btn--ghost btn--block" href="#/home" id="au-guest">Continue as guest</a>
        <p class="tiny muted center">Accounts are stored on this device in this build. No password is ever uploaded.</p>
      </div>`;
  }

  return {
    html: `<div class="auth">
      <header class="auth__top">
        <a class="brand" href="#/onboarding" aria-label="Back">
          <span class="brand__mark">${icon("leaf")}</span>
          <span class="brand__name">Verdant<span>.</span></span>
        </a>
        <a class="auth__skip" href="#/home" id="au-skip">Skip</a>
      </header>
      <div id="auth-body">${body()}</div>
    </div>`,
    mount(root) {
      const draw = () => {
        root.querySelector("#auth-body").innerHTML = body();
        bind();
      };

      function bind() {
        root.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
          if (mode === b.dataset.mode) return;
          mode = b.dataset.mode;
          showPw = false;
          draw();
        }));

        root.querySelector("#au-peek")?.addEventListener("click", () => {
          showPw = !showPw;
          draw();
        });

        root.querySelector("#au-skip")?.addEventListener("click", () => store.finishOnboarding());
        root.querySelector("#au-guest")?.addEventListener("click", () => store.finishOnboarding());

        root.querySelector("#auth-form")?.addEventListener("submit", async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const errEl = root.querySelector("#au-error");
          const btn = root.querySelector("#au-submit");
          const name = (form.querySelector("#au-name")?.value || "").trim();
          const email = (form.querySelector("#au-email")?.value || "").trim();
          const pass = form.querySelector("#au-pass")?.value || "";
          const terms = root.querySelector("#au-terms");

          const fail = (msg) => {
            if (errEl) { errEl.textContent = msg; errEl.classList.add("on"); }
            toast(msg, "warn");
          };

          if (mode === "signup" && name.length < 2) return fail("Add a name so we know what to call you.");
          if (!EMAIL_RE.test(email)) return fail("That email doesn't look right.");
          if (pass.length < 6) return fail("Use at least 6 characters for your password.");
          if (mode === "signup" && terms && !terms.checked) return fail("Please accept the privacy policy to continue.");

          if (btn) btn.disabled = true;

          if (mode === "signup") {
            if (store.hasAccount() && (store.s.account.email || "").toLowerCase() === email.toLowerCase()) {
              if (btn) btn.disabled = false;
              return fail("An account with this email already exists here. Use Sign in.");
            }
            try {
              await store.createAccount({ name, email, password: pass });
            } catch (err) {
              if (btn) btn.disabled = false;
              return fail(err?.message || "Could not create the account.");
            }
          } else {
            if (!store.hasAccount()) {
              if (btn) btn.disabled = false;
              return fail("There's no account on this device yet. Create one first.");
            }
            let res;
            try {
              res = await store.signIn({ email, password: pass });
            } catch (err) {
              if (btn) btn.disabled = false;
              return fail(err?.message || "Could not sign in.");
            }
            if (!res.ok) {
              if (btn) btn.disabled = false;
              return fail(
                res.reason === "no-match"
                  ? "That email doesn't match the account on this device."
                  : res.reason === "no-account"
                    ? "There's no account on this device yet. Create one first."
                    : "That password isn't right. Try again."
              );
            }
          }

          store.finishOnboarding();
          toast(mode === "signup" ? "Welcome to Verdant." : "Signed in. Welcome back.", "ok", 2200);
          location.hash = "#/home";
        });
      }

      bind();
    },
    bare: true,
    public: true
  };
}
