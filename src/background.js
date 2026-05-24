import { getLocal, getSync, setLocal } from "./lib/storage.js";
import { normalizeHostname } from "./lib/runtime.js";

const CONTEXT_MENU_ID = "add-page-to-notes";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: CONTEXT_MENU_ID,
    title: "Add page to notes",
    contexts: ["page"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID || !tab) {
    return;
  }

  await appendPageToNotes(tab.title || "Untitled", tab.url || "");
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === "save-current-session") {
    const name = `quick-save-${new Date().toISOString().replace(/[:.]/g, "-")}`;
    await saveCurrentSession(name);
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  try {
    const targetUrl = changeInfo.url || tab.url;
    if (!targetUrl || !/^https?:/i.test(targetUrl)) {
      return;
    }

    const host = normalizeHostname(new URL(targetUrl).hostname);
    const { blockedSites = [] } = await getSync("blockedSites");
    const blocked = blockedSites.some((site) => host === site || host.endsWith(`.${site}`));

    if (!blocked) {
      return;
    }

    await chrome.scripting.executeScript({
      target: { tabId },
      func: (blockedHost) => {
        document.documentElement.innerHTML = "";
        const body = document.createElement("body");
        body.style.margin = "0";
        body.style.fontFamily = "Space Grotesk, Segoe UI, sans-serif";
        body.style.background = "linear-gradient(145deg, #f6f8fb, #d8e3f0)";
        body.style.color = "#13233a";

        const wrapper = document.createElement("main");
        wrapper.style.maxWidth = "680px";
        wrapper.style.margin = "12vh auto 0";
        wrapper.style.padding = "24px";
        wrapper.style.borderRadius = "16px";
        wrapper.style.background = "rgba(255,255,255,0.92)";
        wrapper.style.border = "1px solid rgba(19,35,58,0.18)";
        wrapper.style.boxShadow = "0 10px 36px rgba(0,0,0,0.1)";

        const title = document.createElement("h1");
        title.setAttribute("data-testid", "blocked-message");
        title.textContent = "Page Blocked";

        const text = document.createElement("p");
        text.textContent = `Access to ${blockedHost} is blocked by Productivity Suite.`;

        wrapper.appendChild(title);
        wrapper.appendChild(text);
        body.appendChild(wrapper);
        document.documentElement.appendChild(body);
      },
      args: [host]
    });
  } catch (error) {
    console.error("Block check failed", error);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    switch (message?.type) {
      case "SAVE_SESSION": {
        const data = await saveCurrentSession(message.name);
        sendResponse({ ok: true, data });
        return;
      }
      case "GET_SESSIONS": {
        const { sessions = {} } = await getLocal("sessions");
        sendResponse({ ok: true, data: sessions });
        return;
      }
      case "RESTORE_SESSION": {
        const data = await restoreSession(message.name);
        sendResponse({ ok: true, data });
        return;
      }
      case "EXPORT_DATA": {
        const data = await exportData();
        sendResponse({ ok: true, data });
        return;
      }
      default:
        sendResponse({ ok: false, error: "Unknown message type" });
    }
  })().catch((error) => {
    sendResponse({ ok: false, error: error.message || String(error) });
  });

  return true;
});

async function saveCurrentSession(name) {
  const sessionName = (name || "").trim();
  if (!sessionName) {
    throw new Error("Session name is required");
  }

  const tabs = await chrome.tabs.query({ currentWindow: true });
  const urls = tabs
    .map((tab) => tab.url)
    .filter((url) => typeof url === "string" && /^https?:/i.test(url));

  const { sessions = {} } = await getLocal("sessions");
  sessions[sessionName] = urls;
  await setLocal({ sessions });

  return { name: sessionName, urls };
}

async function restoreSession(name) {
  const sessionName = (name || "").trim();
  const { sessions = {} } = await getLocal("sessions");
  const urls = sessions[sessionName];

  if (!Array.isArray(urls) || urls.length === 0) {
    throw new Error("No URLs found for this session");
  }

  const newWindow = await chrome.windows.create({ url: urls[0] });
  if (!newWindow.id) {
    throw new Error("Failed to create window");
  }

  for (const url of urls.slice(1)) {
    await chrome.tabs.create({ windowId: newWindow.id, url });
  }

  return { restored: urls.length };
}

async function appendPageToNotes(title, url) {
  const { notes = "" } = await getLocal("notes");
  const line = `- [${title}](${url})`;
  const nextNotes = notes ? `${notes}\n${line}` : line;
  await setLocal({ notes: nextNotes });
  return nextNotes;
}

async function exportData() {
  const local = await getLocal(["sessions", "notes"]);
  const sync = await getSync(["blockedSites"]);

  const payload = {
    sessions: local.sessions || {},
    notes: local.notes || "",
    blockedSites: sync.blockedSites || []
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);

  await chrome.downloads.download({
    url,
    filename: "productivity_suite_export.json",
    saveAs: true
  });

  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return payload;
}
