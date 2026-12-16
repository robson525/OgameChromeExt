const getDiscoveryBtns = () => jQuery('#galaxyContent div.galaxyRow.ctContentRow .planetDiscoverIcons a.planetDiscover');

const getSystem = () => jQuery('#galaxycomponent #galaxyHeader #system_input').val();

async function findArtifactsClick(btn){
    console.log(getTime(), 'Find Artifacts button clicked');
    if(ogameExtConfig.findArtifacts === undefined || ogameExtConfig.findArtifacts === false){
        ogameExtConfig.findArtifacts = { enabled: false };
    }
    ogameExtConfig.findArtifacts.enabled = !ogameExtConfig.findArtifacts.enabled;
    btn.toggleClass('active', ogameExtConfig.findArtifacts.enabled);
    btn.toggleClass('disabled', !ogameExtConfig.findArtifacts.enabled);
    await saveFindArtifacts(ogameExtConfig.findArtifacts);
    await reloadPage(0.1);
}

async function addButtons() {
    
    const systemButtons = jQuery('#galaxycomponent #galaxyHeader .systembuttons');

    const findArtifacts = jQuery("<div id='findArtifacts' class='btn_blue' title='Auto Desoberta'><div class='planetDiscoverIcons'></div>&nbsp;Auto</div>");
    const findArtifactsEnabled = ogameExtConfig.findArtifacts && ogameExtConfig.findArtifacts.enabled;
    findArtifacts.addClass(findArtifactsEnabled ? 'active' : 'disabled');

    systemButtons.prepend(findArtifacts);

    findArtifacts.on('click', async function() {
         await findArtifactsClick(jQuery(this));
    });
}

async function sendAll() {
    var discoverBtns = getDiscoveryBtns();
    while(discoverBtns.length > 0) {
        var discoverBtn = discoverBtns[0];
        var discoverBtnJq = jQuery(discoverBtn);
        var position = Array.from(discoverBtn.classList).find(c => c.startsWith('position'));

        discoverBtnJq[0].click();
        console.log(getTime(),  'Clicked on discover button for planet: ' + position + ' in system: ' + getSystem());
        
        await delay(1000);

        var confirmBtn = jQuery('#errorBoxDecision #errorBoxDecisionYes').parent();
        confirmBtn[0].click();           
        console.log(getTime(),  position + ' - Confirmed discovery mission.');

        await delay(1000);  
        discoverBtns = getDiscoveryBtns();
    }
}
function checkDiscovery() {
    var discoverBtns = getDiscoveryBtns();
    if(discoverBtns.length > 0) {
        console.log(getTime(),  'There are planets available for discovery.');
        return true;
    } else {
        console.log(getTime(),  'No planets available for discovery.');
        return false;
    }
}

async function checkSlots() {
    var slots = jQuery('#galaxyContent div.galaxyRow .galaxyCell #slots');
    var used = parseInt(jQuery(slots).find('#slotUsed').html());
    var total = parseInt(jQuery(slots).find('#slotValue').html());
    console.log(getTime(),  'Used slots: ' + used + ' / ' + total + ' in system: ' + getSystem());

    if(used < total) {
        if(checkDiscovery()) {
            console.log(getTime(),  'Sending discovery missions...');
            await sendAll();
            if(ogameExtConfig.findArtifacts.direction === undefined || ogameExtConfig.findArtifacts.direction === 'next') {
                ogameExtConfig.findArtifacts.direction = 'prev'
            } else {
                ogameExtConfig.findArtifacts.direction = 'next'
            }
            await saveFindArtifacts(ogameExtConfig.findArtifacts);
            await checkSlots();
        } else {
            console.log(getTime(),  'Going to the next system ...');
            if(ogameExtConfig.findArtifacts.direction === undefined || ogameExtConfig.findArtifacts.direction === 'next') {
                jQuery('#galaxycomponent #galaxyHeader span.next')[1].click();
            } else {
                jQuery('#galaxycomponent #galaxyHeader span.prev')[1].click();
            }            
            await delay(1000);
            await checkSlots();
        }

    } else {
        console.log(getTime(),  'All fleet slots are used.');
        await reloadPage(60);
    }
}

async function galaxyMain() {
    await delay(500);

    await addButtons();

    if(!ogameExtConfig.findArtifacts || !ogameExtConfig.findArtifacts.enabled) {
        console.log(getTime(), 'findArtifacts is disabled. Exiting...');
        return;
    }

    await delay(500);
    console.log(getTime(), "Starting the artifact discovery process...");
    checkSlots();
    //setInterval(checkSlots, 1000);
}

galaxyMain();