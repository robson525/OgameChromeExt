let autoUpdateList = [];

function getTechnologyObj(technology) {
    const name = getTechnologyName(technology);
    const level = getTechnologyLevel(technology);
    const status = getTechnologyStatus(technology);
    const isUpgradeable = isTechnologyUpgradeable(technology);
    const isInAutoUpdateList = checkAutoUpdateList(name);
    return {
        name: name,
        level: level,
        status: status,
        isUpgradeable: isUpgradeable && isInAutoUpdateList,
        isInAutoUpdateList: isInAutoUpdateList,
        technology: technology
    };
}

function getTechnologyObjByClass(className) {
    const technology = getTechnology(className);
    return getTechnologyObj(technology);
}

function getTechnologyObjByBtn(btn) {
    const technology = jQuery(btn).closest('li.technology');
    return getTechnologyObj(technology);
}
function getTechnologyByName(technologyName) {
    const technologies = jQuery("#technologies li.technology[aria-label='" + technologyName + "']");
    if (technologies.length > 0) {
        return getTechnologyObj(technologies[0]);
    }
    return null;
}

function checkAutoUpdateList(technologyName) {
    return autoUpdateList.some(t => t.name === technologyName);
}

async function autoUpdateClick(btn) {
    const technology = await getTechnologyObjByBtn(btn);
    console.log('Auto-Update button clicked: ', technology.name);

    if(checkAutoUpdateList(technology.name)) {
        console.log('Removing technology from auto-upgrade list:', technology.name);
        autoUpdateList = autoUpdateList.filter(t => t.name !== technology.name);
        btn.text('-');
        btn.addClass('disabled');
        btn.removeClass('enabled');
    } else {
        console.log('Adding technology to auto-upgrade list:', technology.name);
        autoUpdateList.push({ 
            name: technology.name 
        });
        btn.text('+');
        btn.removeClass('disabled');
        btn.addClass('enabled');
    }

    ogameExtConfig.autoUpdate[currentPlanet.name][currentView] = autoUpdateList;
    await chrome.storage.local.set({ [STORAGE_CONFIGS_ID]: { ...ogameExtConfig, autoUpdate: ogameExtConfig.autoUpdate } });
    await reloadPage(0.1);
}

async function loadAutoUpdateIcons() {    
    const technologiesIcons = jQuery('#pageContent #middle #technologies ul li.technology span.icon');
    
    technologiesIcons.each(function() {
        const technology = getTechnologyObjByBtn(this);
        if(technology.status === "off") {
            return;
        }

        const text = technology.isInAutoUpdateList ? "+" : "-";
        const className = technology.isInAutoUpdateList ? "enabled" : "disabled";
        
        const upgradeButton = jQuery('<button>', {
            class: 'upgrade-btn ' + className,
            title: 'Auto-Upgrade ' + className,
            text: text,
        });
        jQuery(this).append(upgradeButton);
    });

    // Exemplo de evento de clique para o botão de upgrade
    technologiesIcons.on('click', '.upgrade-btn', async function(e) {
        e.stopPropagation();
        await autoUpdateClick(jQuery(this));
    });
}

async function checkAutoUpdateViewDefault() {
    if(!autoUpdateList || autoUpdateList.length === 0) {
        console.log(getTime(), 'No technologies in the auto-update list.');
        goToTheNextUpgradeablePlanet();
    }

    for (const technologyObj of autoUpdateList) {        
        const technology = getTechnologyByName(technologyObj.name);
        if(!technology) {
            console.log(getTime(), 'Technology not found: "' + technologyObj.name + '"');
            continue;
        }

        if(technology.isUpgradeable) {
            console.log(getTime(), 'Upgrading technology: ', technology.name);
            await upgradeTechnology(technology.technology);
        }
    }
}

async function goToTheNextUpgradeablePlanet() {
    console.log(getTime(), 'Checking for the next upgradeable planet.');

    if(ogameExtConfig.autoUpdate == undefined || ogameExtConfig.autoUpdate == null || Object.keys(ogameExtConfig.autoUpdate).length == 0) {
        console.log(getTime(), 'No planets on auto-update list.');
        return;
    }

    const currentPlanetIndex = planetsObj.findIndex(planet => planet.name === currentPlanet.name);

    for(let i = currentPlanetIndex + 1; i < planetsObj.length; i++) {
        const planetObj = planetsObj[i];
        if(ogameExtConfig.autoUpdate[planetObj.name]) {
            if(ogameExtConfig.autoUpdate[planetObj.name][currentView] && ogameExtConfig.autoUpdate[planetObj.name][currentView].length > 0) {
                console.log(getTime(), 'Navigating to next auto-update planet: ', planetObj.name);
                await delay(20000);
                await goToPlanet(planetObj.name);
                return;
            }
        }
    }
    const firstAutoUpdatePlanetName = Object.keys(ogameExtConfig.autoUpdate)[0];
    if(currentPlanet.name != firstAutoUpdatePlanetName 
        && ogameExtConfig.autoUpdate[firstAutoUpdatePlanetName][currentView] 
        && ogameExtConfig.autoUpdate[firstAutoUpdatePlanetName][currentView].length > 0) 
    {
        console.log(getTime(), 'Navigating to the first auto-update planet: ', firstAutoUpdatePlanetName);
        await delay(20000);
        await goToPlanet(firstAutoUpdatePlanetName);
    } else {
        console.log(getTime(), 'No upgradeable planets to navigate to.');
    }
}


async function loadAutoUpdateView() {
    try {    
        if(!autoUpdateList || autoUpdateList.length == 0) {
            console.log(getTime(), 'Update list is empty:', autoUpdateList);
            await goToTheNextUpgradeablePlanet();
            return;
        }
        if (typeof checkAutoUpdateView === "function") {
            console.log(getTime(), "Loading auto-update view ...");
            await checkAutoUpdateView();
        } else {
            await checkAutoUpdateViewDefault();
        }
    } finally {
        await reloadPage(60 * 10);
    }
}


async function autoUpdate() {

    if(["shipyard", "defenses", "fleetdispatch"].includes(currentView)) {
        console.log(getTime(), "Auto-update skipped.");
        return;
    }
    console.log(getTime(), "Loading auto-update for: ", currentPlanet.name, currentView);
    ogameExtConfig.autoUpdate = ogameExtConfig.autoUpdate || {};
    ogameExtConfig.autoUpdate[currentPlanet.name] = ogameExtConfig.autoUpdate[currentPlanet.name] || {};
    ogameExtConfig.autoUpdate[currentPlanet.name][currentView] = ogameExtConfig.autoUpdate[currentPlanet.name][currentView] || [];    
    autoUpdateList = ogameExtConfig.autoUpdate[currentPlanet.name][currentView];

    await loadAutoUpdateIcons();
    await loadAutoUpdateView();
}