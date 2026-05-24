import { getLocal, setLocal } from "./lib/storage.js";
import { sendMessage } from "./lib/runtime.js";

const saveSessionBtn = document.getElementById("save-session-btn");
const sessionsList = document.getElementById("sessions-list");
const notesTextarea = document.getElementById("notes-textarea");
const saveNotesBtn = document.getElementById("save-notes-btn");
const openOptionsBtn = document.getElementById("open-options-btn");
const sessionNameInput = document.getElementById("session-name");

init().catch(renderError);

saveSessionBtn?.addEventListener("click", async () => {
  try {
    const fallback = `session-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-")}`;
    const entered = sessionNameInput?.value.trim();
    const name = entered || window.prompt("Name this session", fallback) || "";

    if (!name.trim()) {
      return;
    }

    await sendMessage({ type: "SAVE_SESSION", name });
    if (sessionNameInput) {
      sessionNameInput.value = "";
    }
    await loadSessions();
  } catch (error) {
    renderError(error);
  }
});

saveNotesBtn?.addEventListener("click", async () => {
  try {
    await setLocal({ notes: notesTextarea?.value || "" });
    showStatus("Notes saved.");
  } catch (error) {
    renderError(error);
  }
});

openOptionsBtn?.addEventListener("click", async () => {
  try {
    await chrome.runtime.openOptionsPage();
  } catch (error) {
    renderError(error);
  }
});

async function init() {
  const { notes = "" } = await getLocal("notes");
  if (notesTextarea) {
    notesTextarea.value = notes;
  }
  await loadSessions();
}

async function loadSessions() {
  const sessions = await sendMessage({ type: "GET_SESSIONS" });
  if (!sessionsList) {
    return;
  }

  sessionsList.textContent = "";
  const names = Object.keys(sessions);

  if (names.length === 0) {
    const empty = document.createElement("div");
    empty.className = "list-item";
    empty.textContent = "No sessions saved yet.";
    sessionsList.appendChild(empty);
    return;
  }

  for (const name of names) {
    const row = document.createElement("div");
    row.className = "list-item";

    const label = document.createElement("span");
    const urls = Array.isArray(sessions[name]) ? sessions[name].length : 0;
    label.textContent = `${name} (${urls} tabs)`;

    const restoreBtn = document.createElement("button");
    restoreBtn.textContent = "Restore";
    restoreBtn.setAttribute("data-testid", `restore-session-${name}`);
    restoreBtn.addEventListener("click", async () => {
      try {
        await sendMessage({ type: "RESTORE_SESSION", name });
        showStatus(`Restored ${name}`);
      } catch (error) {
        renderError(error);
      }
    });

    row.appendChild(label);
    row.appendChild(restoreBtn);
    sessionsList.appendChild(row);
  }
}

function showStatus(message) {
  const status = document.createElement("div");
  status.className = "status";
  status.textContent = message;
  saveNotesBtn?.insertAdjacentElement("afterend", status);
  setTimeout(() => status.remove(), 1200);
}

function renderError(error) {
  const msg = error instanceof Error ? error.message : String(error);
  const status = document.createElement("div");
  status.className = "status error";
  status.textContent = msg;
  document.body.appendChild(status);
  setTimeout(() => status.remove(), 2200);
}
