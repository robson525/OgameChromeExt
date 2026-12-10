
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const getTime = () => {
    var now = new Date();
    return now.getHours() + ':' + now.getMinutes() + ':' + now.getSeconds();
};

async function reloadPage(seconds) {
    console.log(getTime(),  'Reloading the page in ' + seconds + ' seconds ...');
    setInterval(() => {
        console.log(getTime(),  'Reloading the page ...');
        window.location.reload();
    }, 1000 * seconds);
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

function getTechnologies() {
    return jQuery("#technologies li.technology");
}
function getTechnology(technology) {
    return jQuery("#technologies li.technology." + technology);
}
function getTechnologyName(technology) {
    return jQuery(technology).attr("aria-label");
}
function getTechnologyLevel(technology) {
    return parseInt(jQuery(technology).find("span.level span.stockAmount").html());
}
function getTechnologyAmount(technology) {
    return jQuery(technology).find("span.amount").attr("data-value");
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
    const hightlightPlanet = jQuery("#planetList div.hightlightPlanet");
    const hightlightMoon = jQuery("#planetList div.hightlightMoon");
    if(hightlightPlanet.length > 0) {
        return hightlightPlanet;
    } else if(hightlightMoon.length > 0){
        return hightlightMoon;
    } else {
         return jQuery(jQuery("#planetList div.smallplanet")[0]);
    }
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
        const planetAlert = jQuery("#planetList div.smallplanet .ogi-planet_alert");
        for(let i = 0; i < planetAlert.length; i++) {
            const planet = planetAlert[i];
            const planetName = jQuery(planet).parent().find(".planet-name").html().trim();
            const planetkoords = jQuery(planet).parent().find(".planet-koords").html().trim();
            console.log(getTime(), 'Planet alert detected: ' + planetName + ' (' + planetkoords + ')');
            
            if(currentPlanet.name == planetName) {
                console.log(getTime(), 'Current planet is under attack: ' + currentPlanet.name);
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

async function gbMain() {
    await delay(2000);
    await checkAtack();
}
gbMain();