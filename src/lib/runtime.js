export function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      if (!response) {
        reject(new Error("No response from background worker"));
        return;
      }

      if (!response.ok) {
        reject(new Error(response.error || "Request failed"));
        return;
      }

      resolve(response.data);
    });
  });
}

export function normalizeHostname(rawHostname) {
  if (!rawHostname) {
    return "";
  }

  return rawHostname
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}
