function getShipObj(ship){
    return {
        name: getTechnologyName(ship),
        isUpgradeable : isTechnologyUpgradeable(ship),
        quantity: parseInt(getTechnologyAmount(ship)),
        item: jQuery(ship)
    };
}

function getShipsObj(){
    const ships = getTechnologies();
    return ships.map((i, ship) => getShipObj(ship));
}

function selectFleetButtonClick(quantity) {
    console.log(getTime(), "Fleet button clicked", quantity);

    for(const ship of getShipsObj()) {
        if(ship.isUpgradeable && ship.quantity > 0) {
            const shipQuantity = Math.floor(ship.quantity * quantity);
            console.log(getTime(), "Selecting ship:", ship.name, "Quantity:", shipQuantity);
            const input = ship.item.find("input");
            input.val(shipQuantity);
            input[0].dispatchEvent(new Event('keyup', { bubbles: true }));
        }
    }
}

async function addButtonsFleetPercent(buttonsArea) {
    const html = '<button class="fleetdispatch select-percent"></button>';

    for(const i of [2, 3, 4, 5, 6]) {
        const button = jQuery(html);
        button.text("1/" + i);
        button.attr("title", "Select 1/" + i);
        button.attr("data-value", i);
        
        buttonsArea.append(button);
        button[0].addEventListener("click", () => selectFleetButtonClick(1 / i));
    }
    
}

async function sendResourcesClick() {

    if(ogameExtConfig.sendResources && ogameExtConfig.sendResources.enabled) {
        console.log(getTime(), "Disabling send resources");
        await saveSendResources({ enabled: false });
        return;
    }

    ogameExtConfig.sendResources.enabled = true;

    console.log(getTime(), 'Main target loaded: ' + currentPlanet.name + ' (' + currentPlanet.koords + ')');
    ogameExtConfig.sendResources.target = currentPlanet;

    await saveSendResources(ogameExtConfig.sendResources);
    sendResources();
}

async function addButtonsSendResources(buttonsArea) {

    const html = '<button class="fleetdispatch transfer" title="Send Resources"></button>';
    const button = jQuery(html);
    buttonsArea.append(button);
    button[0].addEventListener("click", async () => sendResourcesClick(1));
}

async function addButtons() {
    const nextObj = jQuery("#pageContent #middle #fleetdispatchcomponent #fleet1 #buttonz #allornone .allornonewrap .secondcol");
    if(nextObj.length === 0) {
        console.log(getTime(), 'Buttons area not found');
        return;
    }

    const buttonsArea = jQuery('<div class="secondcol fleft "></div>');

    await addButtonsFleetPercent(buttonsArea);
    await addButtonsSendResources(buttonsArea);

    nextObj.after(buttonsArea);
}

async function main() {    

    await addButtons();

    if(ogameExtConfig.sendResources && ogameExtConfig.sendResources.enabled) {
        await sendResources();
    } else if(ogameExtConfig.spy && ogameExtConfig.spy.enabled) {
        await spy();
    } else if(ogameExtConfig.attack && ogameExtConfig.attack.enabled) {
        await attack();
    } else if(ogameExtConfig.attack && ogameExtConfig.attack.justAttacked && currentView == "fleetdispatch") {
        console.log(getTime(), "Just attacked a planet. Waiting before next attack.");
        ogameExtConfig.attack.justAttacked = false;
        saveAttack(ogameExtConfig.attack);
        await delay(1000);
        jQuery("#pageContent #newmessagesindicatorcomponent .messagesIndicator")[0].click();        
    } else {
        console.log("No attack action configured.");
    }
}