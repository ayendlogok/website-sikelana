document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("vizScrollWrapper");
  const overlay = document.getElementById("dragOverlay");
  const toggleBtn = document.getElementById("toggleModeBtn");
  if (!container || !overlay || !toggleBtn) return;
  let isDown = false;
  let startX, startY;
  let scrollLeft, scrollTop;
  let lastKnownScrollTop = 0;
  let lastKnownScrollLeft = 0;
  toggleBtn.addEventListener("click", () => {
    const isActive = overlay.classList.toggle("active");
    toggleBtn.innerHTML = isActive
      ? '<i class="fa-solid fa-arrows-left-right"></i>'
      : '<i class="fa-solid fa-mouse-pointer"></i>';
    toggleBtn.style.background = isActive ? "#2563eb" : "#059669";
    toggleBtn.style.animation = "none";
  });
  const hint = document.getElementById("scrollHint");
  if (hint) {
    setTimeout(() => {
      hint.style.opacity = "0";
      setTimeout(() => hint.remove(), 600);
    }, 5000);
  }
  const startDrag = (e) => {
    if (!overlay.classList.contains("active")) return;
    isDown = true;
    startX = (e.pageX || e.touches[0].pageX) - container.offsetLeft;
    startY = (e.pageY || e.touches[0].pageY) - container.offsetTop;
    scrollLeft = container.scrollLeft;
    scrollTop = container.scrollTop;
  };
  const stopDrag = () => {
    isDown = false;
  };
  const moveDrag = (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = (e.pageX || e.touches[0].pageX) - container.offsetLeft;
    const y = (e.pageY || e.touches[0].pageY) - container.offsetTop;
    const walkX = (x - startX) * 2;
    const walkY = (y - startY) * 2;
    container.scrollLeft = scrollLeft - walkX;
    container.scrollTop = scrollTop - walkY;
  };
  overlay.addEventListener("mousedown", startDrag);
  overlay.addEventListener("touchstart", startDrag);
  window.addEventListener("mouseup", stopDrag);
  window.addEventListener("touchend", stopDrag);
  overlay.addEventListener("mousemove", moveDrag);
  overlay.addEventListener("touchmove", moveDrag);
  overlay.addEventListener("mouseleave", stopDrag);
});
