async function checkFarm(resources) {

    console.log(getTime(), 'Resources needs to be updated');
    
    const farm = resources[1];
    const farmObj = getTechnologyObj(farm);
    const houseObj = getTechnologyObj(resources[0]);

    if(farmObj.isUpgradeable && farmObj.level <= houseObj.level) {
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