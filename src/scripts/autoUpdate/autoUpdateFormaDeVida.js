async function checkFarm(resources) {

    console.log(getTime(), 'Checking farm...');
    
    const farm = resources[1];
    const farmObj = getTechnologyObj(farm);
    const houseObj = getTechnologyObj(resources[0]);

    if(resourcesFood > 0 && farmObj.level > houseObj.level) {
        console.log(getTime(), 'Farm level is higher than house level and there is food available');
        return false;
    }

    if(farmObj.isUpgradeable) {
        upgradeTechnology(farm);
        return true;
    }

    console.log(getTime(), 'Farm is not upgradeable');
    return true;
}


async function checkAutoUpdateView() {

    const resources = getTechnologies();

    if(await checkFarm(resources)) {
        return;
    }

    for(const resource of resources) {
        const resourceObj = getTechnologyObj(resource);
        if(resourceObj.isUpgradeable) {
            upgradeTechnology(resource);
            return;
        }
    }

    console.log(getTime(), 'No resources are upgradeable');
    await goToTheNextUpgradeablePlanet();
}