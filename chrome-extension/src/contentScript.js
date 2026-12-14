//Update the styling of the stats card to match the styling of the website
//The style updates when the website first loads, and whenever the "reload" button is clicked
function updateStyle() {
  const site = document.getElementById("root");
  const siteScheme = window.getComputedStyle(site).getPropertyValue("color-scheme");
  if(siteScheme.trim() === "dark") {
    document.body.classList.remove('lightMode');
    document.body.classList.add('darkMode');
  }
  else {
    document.body.classList.add('lightMode');
    document.body.classList.remove('darkMode');
  }
}  

//Update the DS results page with a progress card
//background setup
function progressCardCreate() {
  //if the progress card already exists, don't create it a second time
  if (document.getElementById("toolkitCard")) {
    return;
  }

  const activityCardArray = document.getElementsByClassName("ds-your-activity-card__block");
  const activityCard = activityCardArray[0]; //this is the one we want to modify
  if (!activityCard) { //the page hasn't loaded the activity card yet
    return;
  }

  //Find the current class names from the site's own stat cards
  const statClass = classMatch(activityCard, "stat");
  let within = "";
  if (statClass !== "") { // If we find the stat card, only search within it for matching classes
    within = `.${statClass}`;
  }
  const headerClass = classMatch(activityCard, "header", within);
  const titleClass = classMatch(activityCard, "title", within);
  const iconClass = classMatch(activityCard, "icon", within);
  const valueClass = classMatch(activityCard, "value", within);
  const contentClass = classMatch(activityCard, "content", within);
  const descriptionClass = classMatch(activityCard, "description", within);

  let progressCard = activityCard.appendChild(document.createElement("div"));
  progressCard.className = statClass;
  progressCard.id = "toolkitCard" //Fix: Assign correct id so that it doesn't create multiple times

  let progressCardHeader = progressCard.appendChild(document.createElement("div"));
  progressCardHeader.className = headerClass;

  let progressCardTitle = progressCardHeader.appendChild(document.createElement("div"));
  progressCardTitle.className = titleClass;

  let progressCardIcon = progressCardTitle.appendChild(document.createElement("img"));
  progressCardIcon.className = iconClass;
  progressCardIcon.src = 'https://raw.githubusercontent.com/spruce04/Dreaming-Spanish-Toolkit/main/chrome-extension/images/statsIcon.png';

  let progressHeaderText = progressCardTitle.appendChild(document.createElement("span"));
  progressHeaderText.className = "activity-stat-label-239"
  progressHeaderText.textContent = "Monthly Stats";

  let progressCardUpdate = progressCardHeader.appendChild(document.createElement("button"));
  progressCardUpdate.classList.add("refreshStats");
  if (valueClass !== "") { // classList.add("") throws an error, so only add it if we found it
    progressCardUpdate.classList.add(valueClass);
  }
  progressCardUpdate.textContent = "Reload";

  let progressCardContentBox = progressCard.appendChild(document.createElement("div"));
  progressCardContentBox.className = contentClass;

  let progressCardText = progressCardContentBox.appendChild(document.createElement("p"));
  progressCardText.className = descriptionClass;

  let progressCardTextTotal = progressCardText.appendChild(document.createElement("p"));
  progressCardTextTotal.className = "statText";

  let progresscardTextAverage = progressCardText.appendChild(document.createElement("p"));
  progresscardTextAverage.className = "statText";

  const stats = monthlyOverview();
  progressCardTextTotal.textContent = stats.total;
  progresscardTextAverage.textContent = stats.average;

  updateStyle();

  //when refresh button is clicked
  progressCardUpdate.addEventListener("click", () => {
    const stats = monthlyOverview();
    progressCardTextTotal.textContent = stats.total;
    progresscardTextAverage.textContent = stats.average;
    updateStyle();
  }) 
}

// Listen for messages from other parts of the extension
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log(message);
  if (message.progressPage === true) {
    progressCardCreate();
  }
});

// Send messages from the content script
function send(message) {
  chrome.runtime.sendMessage(message);
}

//code to get monthly stats
function monthlyOverview() {
  // Find the calendar, which contains neccessary info. Return an error if we couldn't find it.
  const errorMsg = {total: "Error loading the stats, the site may have changed.", average: "Please check for an extension update, or wait for one soon."};
  const calendar = document.querySelector('[data-testid="your-activity-calendar"]');
  if(!calendar) {
    return errorMsg;
  }

  const daysLogged = calendar.querySelectorAll('[class*="_time_"]'); //the labels on days with time logged
  const allDays = calendar.querySelectorAll('[role="gridcell"]'); //every day in the month
  const monthLabel = calendar.getAttribute("aria-label");
  if(allDays.length == 0 || !monthLabel) {
    return errorMsg;
  }
  //loop through all the days and sum the total amount of time
  let watched = 0;
  for (let i = 0; i < daysLogged.length; i++) {
      watched += parseInt(daysLogged[i].textContent.slice(0, daysLogged[i].textContent.length - 1)); //cut out the 'm'
  };

  //Turn the minutes only into hours and minutes to find the total time
  let hourCount = parseInt(watched / 60);
  let minuteCount = watched - 60 * hourCount;

  //Find the daily average
  let average;
  let avgHours;
  let avgMins;

  //Check if we are looking in the current month and year
  let timeArray = monthLabel.split(" ");
  const timeObject = new Date();
  const year = timeObject.getFullYear();
  const month = timeObject.toLocaleString('default', {month: 'long'});
  if (month == timeArray[0] && year == timeArray[1]) {//if we are in the current month adjust the average accordingly
    const date = timeObject.getDate();
    average = watched / date;
    avgHours = parseInt(average / 60);
    avgMins = (average - 60 * avgHours).toFixed(1);
  }
  else {
    average = watched / (allDays.length);
    avgHours = parseInt(average / 60);
    avgMins = (average - 60 * avgHours).toFixed(1);
  }
 return {total: `Total watched this month: ${hourCount} hour(s) and ${minuteCount} minute(s).`, average: `Average time each day: ${avgHours} hour(s) and ${avgMins} minute(s).`} 
}