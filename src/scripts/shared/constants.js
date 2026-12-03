const queryString = window.location.search;
const urlParams = new URLSearchParams(queryString);
const currentView = urlParams.get("component");

const currentPlanet = getPlanetObj(getHightlightPlanet());

const planetsObj = Array.from(getPlanets()).map(planet => getPlanetObj(jQuery(planet)));

const resourcesMetal = parseInt(jQuery("#top #resourcesbarcomponent #resources_metal").html());
const resourcesMetalOvermark = jQuery("#top #resourcesbarcomponent #resources_metal").hasClass("overmark");
const resourcesCrystal = parseInt(jQuery("#top #resourcesbarcomponent #resources_crystal").html());
const resourcesCrystalOvermark = jQuery("#top #resourcesbarcomponent #resources_crystal").hasClass("overmark");
const resourcesDeuterium = parseInt(jQuery("#top #resourcesbarcomponent #resources_deuterium").html());
const resourcesDeuteriumOvermark = jQuery("#top #resourcesbarcomponent #resources_deuterium").hasClass("overmark");

const resourcesEnergy = parseInt(jQuery("#top #resourcesbarcomponent #resources_energy").html());
const resourcesPopulation = parseInt(jQuery("#top #resourcesbarcomponent #resources_population").html());
const resourcesFood = parseInt(jQuery("#top #resourcesbarcomponent #resources_food").html());