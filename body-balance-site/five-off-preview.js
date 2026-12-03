const entry = document.querySelector(".five-off-entry");
const popup = document.querySelector(".five-off-dialog");
const frame = popup.querySelector("iframe");
const preview = "https://ec-beauty-wheel-test-lok66802547-4226s-projects.vercel.app/";

function openPreview() {
  if (!frame.hasAttribute("src")) frame.src = preview;
  if (!popup.open) popup.showModal();
}

entry.hidden = false;
entry.addEventListener("click", openPreview);
try {
  if (!sessionStorage.getItem("ec-fascia-five-off-preview-seen")) {
    sessionStorage.setItem("ec-fascia-five-off-preview-seen", "1");
    openPreview();
  }
} catch {
  openPreview();
}
