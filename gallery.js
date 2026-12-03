document.addEventListener("DOMContentLoaded", function () {
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const galleryLightbox = document.getElementById("galleryLightbox");
  if (galleryLightbox && galleryItems.length) {
    const image = document.getElementById("galleryLightboxImage");
    const caption = document.getElementById("galleryLightboxCaption");
    const count = document.getElementById("gallerySlideCount");
    const dots = document.getElementById("galleryLightboxDots");
    let active = 0;
    let timer;

    function show(index) {
      active = (index + galleryItems.length) % galleryItems.length;
      const item = galleryItems[active];
      const thumb = item.querySelector("img");
      image.src = thumb.src;
      image.alt = thumb.alt;
      caption.textContent = item.dataset.caption;
      count.textContent = (active + 1) + " / " + galleryItems.length;
      dots.querySelectorAll("button").forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === active);
      });
    }
    function stop() { window.clearInterval(timer); }
    function start() {
      stop();
      if (galleryLightbox.open) timer = window.setInterval(function () { show(active + 1); }, 5000);
    }

    galleryItems.forEach(function (item, index) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "gallery-lightbox-dot";
      dot.setAttribute("aria-label", "Show photo " + (index + 1));
      dot.addEventListener("click", function () { show(index); start(); });
      dots.appendChild(dot);
      item.addEventListener("click", function () {
        show(index);
        galleryLightbox.showModal();
        start();
      });
    });
    document.getElementById("previousGalleryImage").addEventListener("click", function () { show(active - 1); start(); });
    document.getElementById("nextGalleryImage").addEventListener("click", function () { show(active + 1); start(); });
    document.getElementById("closeGalleryLightbox").addEventListener("click", function () { galleryLightbox.close(); });
    galleryLightbox.addEventListener("close", stop);
  }

  const cameraModal = document.getElementById("cameraModal");
  const takePhoto = document.getElementById("takePhotoButton");
  if (!cameraModal || !takePhoto) return;
  const video = document.getElementById("cameraVideo");
  const canvas = document.getElementById("cameraCanvas");
  const captured = document.getElementById("capturedPhoto");
  const status = document.getElementById("cameraStatus");
  const empty = document.getElementById("cameraEmpty");
  const capture = document.getElementById("capturePhoto");
  const retake = document.getElementById("retakePhoto");
  const switchCamera = document.getElementById("switchCamera");
  const save = document.getElementById("savePhoto");
  const saveArea = document.getElementById("cameraSaveArea");
  const grid = document.getElementById("savedMomentsGrid");
  const emptyMessage = document.getElementById("savedMomentsEmpty");
  let stream = null;
  let facingMode = "environment";
  let capturedData = "";

  function stopCamera() {
    if (stream) stream.getTracks().forEach(function (track) { track.stop(); });
    stream = null;
  }
  function closeCamera() {
    stopCamera();
    if (cameraModal.open) cameraModal.close();
  }
  async function startCamera() {
    stopCamera();
    captured.hidden = true;
    capture.hidden = false;
    retake.hidden = true;
    saveArea.hidden = true;
    video.hidden = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      status.textContent = "Camera access is not supported by this browser.";
      empty.textContent = "Camera unavailable";
      capture.disabled = true;
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facingMode } } });
      video.srcObject = stream;
      await video.play();
      empty.hidden = true;
      status.textContent = "Camera ready.";
      capture.disabled = false;
    } catch (error) {
      empty.hidden = false;
      empty.textContent = "Camera unavailable";
      capture.disabled = true;
      status.textContent = error.name === "NotAllowedError"
        ? "Camera permission was denied. Allow camera access in browser settings."
        : "The camera could not be opened.";
    }
  }
  takePhoto.addEventListener("click", function () { cameraModal.showModal(); facingMode = "environment"; startCamera(); });
  document.getElementById("closeCamera").addEventListener("click", closeCamera);
  cameraModal.addEventListener("click", function (event) { if (event.target === cameraModal) closeCamera(); });
  capture.addEventListener("click", function () {
    if (!stream || !video.videoWidth) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (facingMode === "user") { context.translate(canvas.width, 0); context.scale(-1, 1); }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    capturedData = canvas.toDataURL("image/jpeg", 0.82);
    captured.src = capturedData;
    captured.hidden = false;
    video.hidden = true;
    capture.hidden = true;
    retake.hidden = false;
    saveArea.hidden = false;
  });
  retake.addEventListener("click", startCamera);
  switchCamera.addEventListener("click", function () { facingMode = facingMode === "environment" ? "user" : "environment"; startCamera(); });

  function renderMoments() {
    const moments = readCafeStore("cafeMoments", []);
    emptyMessage.hidden = moments.length > 0;
    grid.innerHTML = moments.map(function (moment) {
      return `<article class="saved-moment">
        <img src="${moment.image}" alt="${escapeCafeHTML(moment.caption || "Café moment")}">
        <div class="saved-moment-body">
          <p class="saved-moment-caption">${escapeCafeHTML(moment.caption || "Café moment")}</p>
          <p class="saved-moment-date">${escapeCafeHTML(moment.createdAt)}</p>
          <div class="saved-moment-actions">
            <a href="${moment.image}" download="${escapeCafeHTML(moment.filename)}">Download</a>
            <button type="button" data-delete-moment="${escapeCafeHTML(moment.id)}">Delete</button>
          </div>
        </div>
      </article>`;
    }).join("");
  }
  save.addEventListener("click", function () {
    if (!capturedData) return;
    const moments = readCafeStore("cafeMoments", []);
    const now = new Date();
    moments.unshift({ id: "moment-" + Date.now(), image: capturedData, caption: document.getElementById("photoCaption").value.trim(), createdAt: now.toLocaleString(), filename: "cafe-moment-" + now.toISOString().replace(/[:.]/g, "-") + ".jpg" });
    try {
      writeCafeStore("cafeMoments", moments);
      capturedData = "";
      renderMoments();
      startCamera();
    } catch (error) {
      status.textContent = "Storage is full. Delete an older café moment.";
    }
  });
  grid.addEventListener("click", function (event) {
    const button = event.target.closest("[data-delete-moment]");
    if (!button) return;
    writeCafeStore("cafeMoments", readCafeStore("cafeMoments", []).filter(function (moment) { return moment.id !== button.dataset.deleteMoment; }));
    renderMoments();
  });
  renderMoments();
  window.addEventListener("pagehide", stopCamera);
});
