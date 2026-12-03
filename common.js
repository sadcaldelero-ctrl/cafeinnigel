const ADMIN_PIN = "1234";

function readCafeStore(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeCafeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function updateCafeCartIndicator(cart) {
  const items = Array.isArray(cart) ? cart : [];
  const count = items.reduce(function (sum, item) {
    return sum + Math.max(0, Number(item.quantity) || 0);
  }, 0);
  document.querySelectorAll(".cart-count").forEach(function (badge) {
    badge.textContent = String(count);
  });
  document.querySelectorAll(".cart-icon-link").forEach(function (link) {
    link.setAttribute("aria-label", "Shopping cart, " + count + (count === 1 ? " item" : " items"));
  });
}

function formatCafeMoney(value) {
  return "₱" + Number(value).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function escapeCafeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
  });
}

function applyCafeTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("cafeTheme", theme);
  const toggle = document.getElementById("themeToggle");
  if (toggle) {
    const dark = theme === "dark";
    toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    toggle.setAttribute("title", dark ? "Light mode" : "Dark mode");
    toggle.innerHTML = dark
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0-5.5v2.5M12 19.5V22M4.5 12H2m20 0h-2.5M5.64 5.64 3.87 3.87m16.26 16.26-1.77-1.77m0-12.72 1.77-1.77M3.87 20.13l1.77-1.77"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.1A8.5 8.5 0 0 1 8.9 3.5 8.5 8.5 0 1 0 20.5 15.1Z"/></svg>';
  }
}

const initialCafeTheme = localStorage.getItem("cafeTheme")
  || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyCafeTheme(initialCafeTheme);

document.addEventListener("DOMContentLoaded", function () {
  const navbar = document.querySelector(".navbar");
  if (navbar) {
    const existingToggle = document.getElementById("themeToggle");
    if (!existingToggle) {
      const themeToggle = document.createElement("button");
      themeToggle.type = "button";
      themeToggle.id = "themeToggle";
      themeToggle.className = "theme-toggle";
      navbar.insertBefore(themeToggle, navbar.querySelector("[data-admin-link]"));
      themeToggle.addEventListener("click", function () {
        applyCafeTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      });
    }
    applyCafeTheme(document.documentElement.dataset.theme || "light");
  }
  updateCafeCartIndicator(readCafeStore("cafeCart", []));
  document.querySelectorAll(".year").forEach(function (element) {
    element.textContent = new Date().getFullYear();
  });

  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.textContent = open ? "✕" : "☰";
    });
  }

  const adminLinks = Array.from(document.querySelectorAll("[data-admin-link]"));
  if (adminLinks.length) {
    let adminModal = document.getElementById("adminLoginModal");
    if (!adminModal) {
      adminModal = document.createElement("dialog");
      adminModal.id = "adminLoginModal";
      adminModal.className = "admin-login-modal";
      adminModal.setAttribute("aria-labelledby", "adminLoginTitle");
      adminModal.innerHTML = `<div class="admin-login-card">
        <button class="admin-login-close" type="button" aria-label="Close admin login">×</button>
        <p class="eyebrow">ADMINISTRATOR ACCESS</p>
        <h2 id="adminLoginTitle">Admin Login</h2>
        <p>Enter the administrator PIN to continue.</p>
        <form id="popupAdminLoginForm">
          <label for="popupAdminPin">Admin PIN
            <input id="popupAdminPin" type="password" inputmode="numeric" autocomplete="current-password" required>
          </label>
          <button type="submit">Open Dashboard</button>
        </form>
        <p class="admin-login-feedback" id="popupAdminFeedback" role="status"></p>
      </div>`;
      document.body.appendChild(adminModal);
    }

    adminLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        if (sessionStorage.getItem("cafeAdminLoggedIn") === "yes") {
          window.location.href = "admin.html";
        } else {
          adminModal.showModal();
          document.getElementById("popupAdminPin").focus();
        }
      });
    });
    adminModal.querySelector(".admin-login-close").addEventListener("click", function () { adminModal.close(); });
    adminModal.addEventListener("click", function (event) { if (event.target === adminModal) adminModal.close(); });
    document.getElementById("popupAdminLoginForm").addEventListener("submit", function (event) {
      event.preventDefault();
      const pin = document.getElementById("popupAdminPin").value;
      if (pin !== ADMIN_PIN) {
        document.getElementById("popupAdminFeedback").textContent = "Incorrect PIN. Please try again.";
        return;
      }
      sessionStorage.setItem("cafeAdminLoggedIn", "yes");
      adminModal.close();
      window.location.href = "admin.html";
    });
  }

  const menuLogin = document.getElementById("menuLogin");
  const menuLoginForm = document.getElementById("menuLoginForm");
  const exploreMenu = document.querySelector('.hero a[href="menu.html"]');
  if (exploreMenu) {
    exploreMenu.addEventListener("click", function (event) {
      event.preventDefault();
      if (sessionStorage.getItem("cafeMenuLoggedIn") === "yes") {
        window.location.href = "menu.html";
      } else if (menuLogin) {
        menuLogin.showModal();
      }
    });
  }
  if (menuLoginForm && menuLogin) {
    menuLoginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!menuLoginForm.reportValidity()) return;
      sessionStorage.setItem("cafeMenuLoggedIn", "yes");
      menuLogin.close();
      window.location.href = "menu.html";
    });
    const closeLogin = document.getElementById("closeMenuLogin");
    if (closeLogin) closeLogin.addEventListener("click", function () { menuLogin.close(); });
  }
});
