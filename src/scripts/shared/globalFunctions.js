const planetsUpgradeList = ["Colonia5", "Illidan", "Arthas"];

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const getTime = () => {
    var now = new Date();
    return now.getHours() + ':' + now.getMinutes() + ':' + now.getSeconds();
};

async function reloadPage(seconds) {
    console.log(getTime(),  'Reloading the page in ' + seconds + ' seconds ...');
    await delay(1000 * seconds);
    console.log(getTime(),  'Reloading the page ...');
    window.location.reload();
}

function getPlanetObj(planet) {
    const mainTargetName = planet.find(".planet-name").html().trim();
    const mainTargetKoords = planet.find(".planet-koords").html().trim();

    const targetKoordsSplit = mainTargetKoords.split(':');
    const targetGalaxy = targetKoordsSplit[0];
    const targetSystem = targetKoordsSplit[1];
    const targetPlanet = targetKoordsSplit[2];

    return {
        name: mainTargetName,
        koords: mainTargetKoords,
        galaxy: targetGalaxy,
        system: targetSystem,
        planet: targetPlanet
    };
}

function getTechnology(technology) {
    return jQuery("#technologies li.technology." + technology);
}
function getTechnologyName(technology) {
    return jQuery(technology).attr("aria-label").trim();
}
function getTechnologyLevel(technology) {
    return parseInt(jQuery(technology).find("span.level span.stockAmount").html());
}
function getTechnologyStatus(technology) {
    return jQuery(technology).attr("data-status").trim();
}
function isTechnologyUpgradeable(technology) {
    return getTechnologyStatus(technology) == "on"
}
async function upgradeTechnology(technology) {
     const upgradeButton = jQuery(technology).find("button.upgrade");
     if(upgradeButton.length === 0) {
        console.log(getTime(), 'Upgrade button not found for technology:', technology);
        return;
     }
     upgradeButton[0].click();
}

function getPlanets(){
    return jQuery("#planetList a.planetlink");
}

function getPlanetsNames(){
    const planets = getPlanets();
    const planetNames = [];
    for(let i = 0; i < planets.length; i++) {
        const planet = jQuery(planets[i]);
        const planetName = planet.find(".planet-name").html().trim();
        planetNames.push(planetName);
    }
    return planetNames;
}

function getHightlightPlanet(){
    const planets = getPlanets();
    if(planets.length > 1) {
        return jQuery("#planetList div.hightlightPlanet");
    } else {
         return jQuery(jQuery("#planetList div.smallplanet")[0]);
    }
}
function getHightlightPlanetName(){
    const currentPlanet = getHightlightPlanet();
    return currentPlanet.find(".planet-name").html().trim();
}

function isCurrentPlanetInUpgradeList(){
    const currentPlanet = getHightlightPlanetName();
    const isUpgradeable = planetsUpgradeList.includes(currentPlanet);
    if(isUpgradeable) {
        console.log(getTime(), 'Current planet is in the upgrade list. Proceeding...');
    } else {
        console.log(getTime(), 'Current planet is not in the upgrade list. Exiting...');
    }
    return isUpgradeable;
}

function getPlanetsUpgradeable(icon){
    const planets = getPlanets();
    const upgradeablePlanets = [];
    for(let i = 0; i < planets.length; i++) {
        const planet = jQuery(planets[i]);
        const planetName = planet.find(".planet-name").html().trim();  
        const constructionIcons = planet.parent().find("div.constructionIcons a.constructionIcon " + icon);
        if(constructionIcons.length > 0) {
            //console.log(getTime(), 'Construction in progress on planet: ' + planetName);
        } else {
            upgradeablePlanets.push(planetName);
            //console.log(getTime(), 'No construction in progress on planet: ' + planetName);
        }
    }
    return upgradeablePlanets;
}

async function goToPlanet(planetName){
    const planet = jQuery("#planetList div.smallplanet .planet-name").filter(function() {
        return jQuery(this).html().trim() === planetName;
    }).first();
    if(planet.length > 0) {
        console.log(getTime(), 'Navigating to planet: ' + planetName);
        planet.parent()[0].click();
    } else {
        console.log(getTime(), 'Planet not found: ' + planetName);
    }
}

function checkAtack(){
    const attackAlert = jQuery("#pageContent #top #notificationbarcomponent #attack_alert");
    if(attackAlert.length > 0) {
        const currentPlanet = getHightlightPlanetName();
        const planetAlert = jQuery("#planetList div.smallplanet .ogi-planet_alert");
        for(let i = 0; i < planetAlert.length; i++) {
            const planet = planetAlert[i];
            const planetName = jQuery(planet).parent().find(".planet-name").html().trim();
            const planetkoords = jQuery(planet).parent().find(".planet-koords").html().trim();
            console.log(getTime(), 'Planet alert detected: ' + planetName + ' (' + planetkoords + ')');
            
            if(currentPlanet == planetName) {
                console.log(getTime(), 'Current planet is under attack: ' + currentPlanet);
                // Add any additional logic for handling the current planet under attack here.
            }
            else {
                // await goToPlanet(planetName);
                break;
            }
        }
    }   
}

function goToView(view){
    const viewButton = jQuery("#pageContent #left #toolbarcomponent ul li a span.textlabel:contains('" + view + "')");
    if(viewButton.length > 0) {
        console.log(getTime(), 'Navigating to view: ' + view);
        viewButton[0].click();
    } else {
        console.log(getTime(), 'View not found: ' + view);
    }
}

async function main() {
    await delay(2000);
    await checkAtack();
}
main();