async function loadMainTarget() {
    const planets = getPlanets();    
    const mainTarget = getPlanetObj(planets.first());
    console.log(getTime(), 'Main target loaded: ' + mainTarget.name + ' (' + mainTarget.koords + ')');
    ogameExtConfig.sendResources.target = mainTarget
    saveSendResources(ogameExtConfig.sendResources);
}

async function goToNextPlanet() {
    console.log(getTime(), 'Going to the next planet.');
    const planets = getPlanets();
    const currentIndex = planets.toArray().findIndex(planet => jQuery(planet).find(".planet-name").html().trim() === currentPlanet.name);
    const nextIndex = (currentIndex + 1) % planets.length;

    if(nextIndex > 0){
        const nextPlanet = planets.eq(nextIndex);    
        console.log(getTime(), 'Next planet: ' + nextPlanet.find(".planet-name").html().trim());
        nextPlanet[0].click();
    } else {
        console.log(getTime(), 'No next planet available.');
        ogameExtConfig.sendResources.enabled = false;
        ogameExtConfig.sendResources.alreadySent = null;
        saveSendResources(ogameExtConfig.sendResources);
    }
}

async function sendShips() {
    console.log(getTime(), 'Sending ships');
    let oglDispatch;
    do{
        oglDispatch = jQuery("#pageContent .content .ogl-dispatch");
        if(oglDispatch.is(':hidden')) {
            jQuery("#pageContent .content .ogl-dispatch-icons .ogi-plus-icon")[0].click();
            console.log(getTime(), 'Opening dispatch panel.');
        }
        await delay(200);
    } while(oglDispatch.length === 0 || oglDispatch.is(':hidden'));

    oglDispatch.find(".ogl-cargo .select-most")[0].click();
    await delay(500);

    oglDispatch.find(".ogl-transport .ogl-res-transport .ogl-fleet-203")[0].click();
    await delay(500);

    jQuery("#pageContent #fleetdispatchcomponent #continueToFleet2")[0].click();
    console.log(getTime(), 'Proceeded to fleet 2.');
    await delay(900);

    console.log(getTime(), 'Filling galaxy to ' + ogameExtConfig.sendResources.target.galaxy + '.');
    jQuery("#pageContent #fleetboxdestination #target .coords #galaxy")[0].value = ogameExtConfig.sendResources.target.galaxy;
    console.log(getTime(), 'Filling system to ' + ogameExtConfig.sendResources.target.system + '.');
    jQuery("#pageContent #fleetboxdestination #target .coords #system")[0].value = ogameExtConfig.sendResources.target.system;
    console.log(getTime(), 'Filling position to ' + ogameExtConfig.sendResources.target.planet + '.');
    jQuery("#pageContent #fleetboxdestination #target .coords #position")[0].value = ogameExtConfig.sendResources.target.planet;
    jQuery("#pageContent #fleetboxdestination #target .coords #position")[0].dispatchEvent(new Event('input', { bubbles: true }));
    jQuery("#pageContent #fleetboxdestination #target .coords #position")[0].dispatchEvent(new Event('change', { bubbles: true }));
    jQuery("#pageContent #fleetboxdestination #target .coords #position")[0].dispatchEvent(new Event('keyup', { bubbles: true }));

    jQuery("#pageContent #fleetboxdestination #target .target .planet_selected")[0].click();
    await delay(1000);

    jQuery("#pageContent #resources #loadAllResources .select-most")[0].click();
    console.log(getTime(), 'All resources loaded.');
    await delay(500);

    jQuery("#pageContent #fleetboxmission ul#missions li.ipiHintable a span.textlabel:contains('Transportar')").parent()[0].click();
    await delay(500);
    
    const sendFleet =jQuery("#pageContent #fleetdispatchcomponent #sendFleet");
    if(sendFleet.hasClass('off') === false) {
        sendFleet[0].click();
        console.log(getTime(), 'Fleet sent.');
        await saveLastSent();
    } else {
        console.log(getTime(), 'Fleet not sent, send button is off.');
    }
}

async function saveLastSent() {

    ogameExtConfig.sendResources.lastSent = currentPlanet;
    if(!ogameExtConfig.sendResources.alreadySent)
        ogameExtConfig.sendResources.alreadySent = [];
    ogameExtConfig.sendResources.alreadySent.push(currentPlanet.koords);
    saveSendResources(ogameExtConfig.sendResources);

}

async function sendResources() {
    if(!ogameExtConfig.sendResources.target){
        await loadMainTarget();
    }

    console.log(getTime(), 'Current planet: ' + currentPlanet.name);

    if(currentPlanet.name === ogameExtConfig.sendResources.target.name){
        console.log(getTime(), 'Current planet is the main target.');
        await goToNextPlanet();
        return;    
    }
    if(ogameExtConfig.sendResources.alreadySent && ogameExtConfig.sendResources.alreadySent.includes(currentPlanet.koords)) {
        console.log(getTime(), 'Resources have already been sent from this planet.');
        await goToNextPlanet();
        return;
    }

    await delay(500);
    if (jQuery("#pageContent #fleetdispatchcomponent #fleet1 #warning .noShips").length > 0) {
        console.log(getTime(), 'No ships available to send.');
        await goToNextPlanet();
        return;
    }

    await sendShips();
}

async function main() {
    await delay(500);

    if(ogameExtConfig.sendResources && ogameExtConfig.sendResources.enabled) {
        await sendResources();
    } else {
        console.log("Send resources setting is disabled.");
    }
}