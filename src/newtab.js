import { getLocal } from "./lib/storage.js";

const notesWidget = document.getElementById("widget-notes");
const sessionsWidget = document.getElementById("widget-sessions");

init().catch((error) => {
  if (notesWidget) {
    notesWidget.textContent = error instanceof Error ? error.message : String(error);
  }
});

async function init() {
  const { notes = "", sessions = {} } = await getLocal(["notes", "sessions"]);

  if (notesWidget) {
    notesWidget.textContent = notes || "No notes yet. Save one from the popup.";
  }

  if (!sessionsWidget) {
    return;
  }

  sessionsWidget.textContent = "";
  const names = Object.keys(sessions);

  if (names.length === 0) {
    const empty = document.createElement("div");
    empty.className = "list-item";
    empty.textContent = "No sessions yet.";
    sessionsWidget.appendChild(empty);
    return;
  }

  for (const name of names) {
    const item = document.createElement("div");
    item.className = "list-item";

    const count = Array.isArray(sessions[name]) ? sessions[name].length : 0;
    item.textContent = `${name} (${count} tabs)`;

    sessionsWidget.appendChild(item);
  }
}
