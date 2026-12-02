const resourcesFood = parseInt(jQuery("#top #resourcesbarcomponent #resources_food").html());

async function checkFarm() {
    if(resourcesFood <= 0) {
        console.log(getTime(), 'Food resources are negative.');
        if(!autoUpdateList.includes("Fazenda da Biosfera") && ) {
            console.log(getTime(), 'Farm is not in the auto-update list.');
            return false;
        }

        const farm = getTechnology("farm");

        if(isTechnologyUpgradeable(farm)) {
            upgradeTechnology(farm);
        }
        console.log(getTime(), 'Farm is not upgradeable.');
        await reloadPage(60 * 5);
        return true;
    }
    return false;
}

async function goToTheNextUpgradeablePlanet(upgradeablePlanets) {
    const planetsNames = getPlanetsNames();
    const currentPlanet = getHightlightPlanetName();
    const currentPlanetIndex = planetsNames.indexOf(currentPlanet);

    for(let i = currentPlanetIndex + 1; i < planetsNames.length; i++) {
        if(upgradeablePlanets.includes(planetsNames[i])) {
            await delay(5000);
            await goToPlanet(planetsNames[i]);
            return;
        }
    }
    if(currentPlanet != upgradeablePlanets[0]) {
        await delay(5000);
        await goToPlanet(upgradeablePlanets[0]);
    } else {
        console.log(getTime(), 'No upgradeable planets to navigate to.');
    }
}

async function checkAutoUpdateView() {

    if(await checkSolarPlant()) {
        return;
    }

    const metalMine = await getTechnologyObjByClass("metalMine");
    const metalStorage = await getTechnologyObjByClass("metalStorage");
    const crystalMine = await getTechnologyObjByClass("crystalMine");
    const crystalStorage = await getTechnologyObjByClass("crystalStorage");
    const deuteriumSynthesizer = await getTechnologyObjByClass("deuteriumSynthesizer");
    const deuteriumStorage = await getTechnologyObjByClass("deuteriumStorage");

    if(metalMine.level <= (crystalMine.level + 2) && metalMine.isUpgradeable) {
        await upgradeTechnology(metalMine.technology);
    } else if(crystalMine.level <= (deuteriumSynthesizer.level + 3) && crystalMine.isUpgradeable) {
        await upgradeTechnology(crystalMine.technology);
    } else if(deuteriumSynthesizer.level < crystalMine.level && deuteriumSynthesizer.isUpgradeable) {
        await upgradeTechnology(deuteriumSynthesizer.technology);
    } else if(metalStorage.isUpgradeable) {
        await upgradeTechnology(metalStorage.technology);
    } else if(crystalStorage.isUpgradeable) {
        await upgradeTechnology(crystalStorage.technology);
    } else if(deuteriumStorage.isUpgradeable) {
        await upgradeTechnology(deuteriumStorage.technology);
    } else {
        console.log(getTime(), 'No technology is upgradeable.');        
        const upgradeablePlanets = getPlanetsUpgradeable(".icon_wrench");        
        if(upgradeablePlanets.length > 0) {
            await goToTheNextUpgradeablePlanet(upgradeablePlanets);
        }
        else {
            console.log(getTime(), 'No upgradeable planets found.');
        }
    }
}