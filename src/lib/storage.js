export function storageGet(area, keys) {
  return new Promise((resolve, reject) => {
    chrome.storage[area].get(keys, (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(result);
    });
  });
}

export function storageSet(area, data) {
  return new Promise((resolve, reject) => {
    chrome.storage[area].set(data, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

export async function getLocal(keys) {
  return storageGet("local", keys);
}

export async function setLocal(data) {
  return storageSet("local", data);
}

export async function getSync(keys) {
  return storageGet("sync", keys);
}

export async function setSync(data) {
  return storageSet("sync", data);
}
