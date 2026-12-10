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

async function selectFleetButtonClick(quantity) {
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

async function selectFleet12ButtonClick() {
    await selectFleetButtonClick(1/2);
}
async function selectFleet13ButtonClick() {
    await selectFleetButtonClick(1/3);
}
async function selectFleet14ButtonClick() {
    await selectFleetButtonClick(1/4);
}

async function addButtons() {
    
    const nextObj = jQuery("#pageContent #middle #fleetdispatchcomponent #fleet1 #buttonz #allornone .allornonewrap .secondcol");
    if(nextObj.length === 0) {
        console.log(getTime(), 'Buttons area not found');
        return;
    }

    const buttonsArea = jQuery('<div class="secondcol fleft "></div>');
    const html = '<button class="fleetdispatch select-percent" style="height: 32px; width: 32px;"></button>';

    const button12 = jQuery(html);
    button12.text('1/2');
    const button13 = jQuery(html);
    button13.text('1/3');
    const button14 = jQuery(html);
    button14.text('1/4');
    
    buttonsArea.append(button12);
    buttonsArea.append(button13);
    buttonsArea.append(button14);
    nextObj.after(buttonsArea);

    button12[0].addEventListener("click", selectFleet12ButtonClick);
    button13[0].addEventListener("click", selectFleet13ButtonClick);
    button14[0].addEventListener("click", selectFleet14ButtonClick);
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