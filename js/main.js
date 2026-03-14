document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menuBtn");
  const sidebar = document.querySelector(".sidebar");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      if (window.innerWidth <= 1024) {
        sidebar.classList.toggle("open");
      } else {
        document.body.classList.toggle("sidebar-collapsed");
      }
    });
  }
  document.addEventListener("click", (e) => {
    if (window.innerWidth <= 1024) {
      if (
        !sidebar.contains(e.target) &&
        !menuBtn.contains(e.target) &&
        sidebar.classList.contains("open")
      ) {
        sidebar.classList.remove("open");
      }
    }
  });
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 1024 && sidebar.classList.contains("open")) {
        sidebar.classList.remove("open");
      }
    });
  });
  const isTouchDevice =
    "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (!isTouchDevice) {
    const shadow = document.createElement("div");
    shadow.className = "cursor-shadow";
    document.body.appendChild(shadow);
    document.addEventListener("mousemove", (e) => {
      shadow.style.left = e.clientX + "px";
      shadow.style.top = e.clientY + "px";
    });
  }
  const createTapEffect = (x, y) => {
    const tap = document.createElement("div");
    tap.className = "tap-effect";
    tap.style.left = x + "px";
    tap.style.top = y + "px";
    document.body.appendChild(tap);
    setTimeout(() => tap.remove(), 600);
  };
  document.addEventListener("mousedown", (e) => {
    if (isTouchDevice || e.button === 0) {
      createTapEffect(e.clientX, e.clientY);
    }
  });
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach((link) => {
    if (link.getAttribute("href") === currentPath) {
      link.classList.add("active");
    } else {
    }
  });
});
