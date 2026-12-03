async function checkSolarPlant() {
    if(resourcesEnergy < 0) {
        console.log(getTime(), 'Energy resources are negative.');
        if(!checkAutoUpdateList("Planta de Energia Solar")) {
            console.log(getTime(), 'Solar plant is not in the auto-update list.');
            return false;
        }

        const solarPlant = getTechnology("solarPlant");

        if(isTechnologyUpgradeable(solarPlant)) {
            upgradeTechnology(solarPlant);
        }
        console.log(getTime(), 'Solar plant is not upgradeable.');
        return true;
    }
    return false;
}

async function checkAutoUpdateView() {

    if(await checkSolarPlant()) {
        await goToTheNextUpgradeablePlanet();
        await reloadPage(60 * 5);
        return;
    }

    const metalMine = await getTechnologyObjByClass("metalMine");
    const metalStorage = await getTechnologyObjByClass("metalStorage");
    const crystalMine = await getTechnologyObjByClass("crystalMine");
    const crystalStorage = await getTechnologyObjByClass("crystalStorage");
    const deuteriumSynthesizer = await getTechnologyObjByClass("deuteriumSynthesizer");
    const deuteriumStorage = await getTechnologyObjByClass("deuteriumStorage");


    if(resourcesMetalOvermark && metalStorage.isUpgradeable){
        await upgradeTechnology(metalStorage.technology);
    } else if(resourcesCrystalOvermark && crystalStorage.isUpgradeable){
        await upgradeTechnology(crystalStorage.technology);
    } else if(resourcesDeuteriumOvermark && deuteriumStorage.isUpgradeable){
        await upgradeTechnology(deuteriumStorage.technology);
    } else if(metalMine.level <= (crystalMine.level + 2) && metalMine.isUpgradeable) {
        await upgradeTechnology(metalMine.technology);
    } else if(crystalMine.level <= (deuteriumSynthesizer.level + 3) && crystalMine.isUpgradeable) {
        await upgradeTechnology(crystalMine.technology);
    } else if(deuteriumSynthesizer.level < crystalMine.level && deuteriumSynthesizer.isUpgradeable) {
        await upgradeTechnology(deuteriumSynthesizer.technology);
    } else if(metalStorage.isUpgradeable && metalStorage.level <= (crystalStorage.level + 2)) {
        await upgradeTechnology(metalStorage.technology);
    } else if(crystalStorage.isUpgradeable && crystalStorage.level <= (deuteriumStorage.level + 2)) {
        await upgradeTechnology(crystalStorage.technology);
    } else if(deuteriumStorage.isUpgradeable && deuteriumStorage.level < crystalStorage.level) {
        await upgradeTechnology(deuteriumStorage.technology);
    } else {
        console.log(getTime(), 'No technology is upgradeable.');        
        await goToTheNextUpgradeablePlanet();
    }

    await reloadPage(60 * 5);
}