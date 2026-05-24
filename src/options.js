import { getSync, setSync } from "./lib/storage.js";
import { normalizeHostname, sendMessage } from "./lib/runtime.js";

const hostInput = document.getElementById("block-hostname-input");
const addBtn = document.getElementById("add-block-btn");
const listEl = document.getElementById("blocked-sites-list");
const exportBtn = document.getElementById("export-data-btn");

init().catch(renderError);

addBtn?.addEventListener("click", async () => {
  try {
    const normalized = normalizeHostname(hostInput?.value || "");
    if (!normalized) {
      showStatus("Enter a valid hostname.", true);
      return;
    }

    const { blockedSites = [] } = await getSync("blockedSites");
    if (!blockedSites.includes(normalized)) {
      blockedSites.push(normalized);
      blockedSites.sort();
      await setSync({ blockedSites });
    }

    if (hostInput) {
      hostInput.value = "";
    }

    await renderBlockedSites();
    showStatus("Hostname saved to sync storage.");
  } catch (error) {
    renderError(error);
  }
});

exportBtn?.addEventListener("click", async () => {
  try {
    await sendMessage({ type: "EXPORT_DATA" });
    showStatus("Export started.");
  } catch (error) {
    renderError(error);
  }
});

async function init() {
  await renderBlockedSites();
}

async function renderBlockedSites() {
  const { blockedSites = [] } = await getSync("blockedSites");
  if (!listEl) {
    return;
  }

  listEl.textContent = "";

  if (blockedSites.length === 0) {
    const empty = document.createElement("div");
    empty.className = "list-item";
    empty.textContent = "No blocked hostnames yet.";
    listEl.appendChild(empty);
    return;
  }

  for (const host of blockedSites) {
    const row = document.createElement("div");
    row.className = "list-item";

    const label = document.createElement("span");
    label.textContent = host;

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", async () => {
      const next = blockedSites.filter((item) => item !== host);
      await setSync({ blockedSites: next });
      await renderBlockedSites();
    });

    row.appendChild(label);
    row.appendChild(removeBtn);
    listEl.appendChild(row);
  }
}

function showStatus(message, isError = false) {
  const status = document.createElement("div");
  status.className = `status${isError ? " error" : ""}`;
  status.textContent = message;
  exportBtn?.insertAdjacentElement("afterend", status);
  setTimeout(() => status.remove(), 1500);
}

function renderError(error) {
  showStatus(error instanceof Error ? error.message : String(error), true);
}
