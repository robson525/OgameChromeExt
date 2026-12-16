const STORAGE_CONFIGS_BASE = "ogame.galaxy.ogameExtConfig";
var STORAGE_CONFIGS_ID = STORAGE_CONFIGS_BASE;
var universeId = null;
var universeName = null;

const ogameLoginConfig = {};
const ogameExtConfig = {};

const configForm = document.getElementById("configForm");

async function saveAutoLogin() {
  console.log("Saving autoLogin setting", configForm.autoLogin.checked);
  if(ogameLoginConfig.autoLogin === undefined) {
    ogameLoginConfig.autoLogin = [];
  }
  if(configForm.autoLogin.checked) {
    if(!(ogameLoginConfig.autoLogin.includes(universeName))) {
      ogameLoginConfig.autoLogin.push(universeName);
    }
  } else {
    const index = ogameLoginConfig.autoLogin.indexOf(universeName);
    if(index > -1) {
      ogameLoginConfig.autoLogin.splice(index, 1);
    }
  }
  await chrome.storage.local.set({ [STORAGE_CONFIGS_BASE]: ogameLoginConfig });
}

async function saveFindArtifacts(value) {
  console.log("Saving findArtifacts setting", value);
  await chrome.storage.local.set({ [STORAGE_CONFIGS_ID]: { ...ogameExtConfig, findArtifacts: value } });
}

async function saveSendResources(newSendResources) {
  ogameExtConfig.sendResources = newSendResources;
  await chrome.storage.local.set({ [STORAGE_CONFIGS_ID]: { ...ogameExtConfig, sendResources: newSendResources } });
}

async function saveSpy(newSpy) {
  ogameExtConfig.spy = newSpy;
  await chrome.storage.local.set({ [STORAGE_CONFIGS_ID]: { ...ogameExtConfig, spy: newSpy } });
}
async function saveAttack(newAttack) {
  ogameExtConfig.attack = newAttack;
  await chrome.storage.local.set({ [STORAGE_CONFIGS_ID]: { ...ogameExtConfig, attack: newAttack } });
}
async function saveSpyAndAttack(newSpyAndAttack) {
  ogameExtConfig.spyAndAttack = newSpyAndAttack;
  await chrome.storage.local.set({ [STORAGE_CONFIGS_ID]: { ...ogameExtConfig, spyAndAttack: newSpyAndAttack } });
}

async function spyAndAttack() {
  console.log("Espionage and Attacking...");
  ogameExtConfig.attack = { enabled: false };
  saveAttack({ enabled: false });
  saveSpy({ enabled: true });
  saveSpyAndAttack(true);
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const newUrl = new URL(tab.url).origin + "/game/index.php?page=ingame&component=galaxy";
  await chrome.tabs.create({ url: newUrl });

  const data = await chrome.storage.local.get([STORAGE_CONFIGS_ID]);
  console.log("Spy and Attack sequence initiated.", ogameExtConfig, data[STORAGE_CONFIGS_ID]);
}

async function loadConfigs() {
  const url = new URL (window.location.href);
  universeName = document.title.trim();  

  universeId = url.hostname.split('.')[0];
  STORAGE_CONFIGS_ID += "." + universeId;

  console.log("Current Universe:", universeName, universeId);

  console.log("Loading ogameExtConfig...");
  const data = await chrome.storage.local.get([STORAGE_CONFIGS_ID]);
  Object.assign(ogameExtConfig, data[STORAGE_CONFIGS_ID]);

  const loginData = await chrome.storage.local.get([STORAGE_CONFIGS_BASE]);
  Object.assign(ogameLoginConfig, loginData[STORAGE_CONFIGS_BASE]);

  console.log("Loaded ogameExtConfig:", ogameExtConfig);

  await delay(100);
  if (typeof autoUpdate === "function") {
    console.log("Auto updating...");
    await autoUpdate();
  }
  if (typeof main === "function") {
    console.log("Running main function...");
    await main();
  }
}

loadConfigs();