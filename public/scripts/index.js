// convert epochtime to JavaScripte Date object
function epochToJsDate(epochTime){
  return new Date(epochTime*1000);
}


// convert time to human-readable format YYYY/MM/DD HH:MM:SS
function epochToDateTime(epochTime){
  var epochDate = new Date(epochToJsDate(epochTime));
  var dateTime = epochDate.getFullYear() + "/" +
    ("00" + (epochDate.getMonth() + 1)).slice(-2) + "/" +
    ("00" + epochDate.getDate()).slice(-2) + " " +
    ("00" + epochDate.getHours()).slice(-2) + ":" +
    ("00" + epochDate.getMinutes()).slice(-2) + ":" +
    ("00" + epochDate.getSeconds()).slice(-2);




  return dateTime;
}
  



// function to plot values on charts
function plotValues(chart, timestamp, value){
  var x = epochToJsDate(timestamp).getTime();
  var y = Number (value);
  if(chart.series[0].data.length > 40) {
    chart.series[0].addPoint([x, y], true, true, true);
  } else {
    chart.series[0].addPoint([x, y], true, false, true);
  }
}




// DOM elements
const loginElement = document.querySelector('#login-form');
const contentElement = document.querySelector("#content-sign-in");
const userDetailsElement = document.querySelector('#user-details');
const authBarElement = document.querySelector('#authentication-bar');
const deleteButtonElement = document.getElementById('delete-button');
const deleteModalElement = document.getElementById('delete-modal');
const deleteDataFormElement = document.querySelector('#delete-data-form');
const viewDataButtonElement = document.getElementById('view-data-button');
const hideDataButtonElement = document.getElementById('hide-data-button');
const tableContainerElement = document.querySelector('#table-container');
const chartsRangeInputElement = document.getElementById('charts-range');
const loadDataButtonElement = document.getElementById('load-data');
const cardsCheckboxElement = document.querySelector('input[name=cards-checkbox]');
//const gaugesCheckboxElement = document.querySelector('input[name=gauges-checkbox]');
const chartsCheckboxElement = document.querySelector('input[name=charts-checkbox]');

//id="feednow"
const feednow = document.getElementById('feednow');

// DOM elements for sensor readings
const cardsReadingsElement = document.querySelector("#cards-div");
//const gaugesReadingsElement = document.querySelector("#gauges-div");
const chartsDivElement = document.querySelector('#charts-div');
const water_tempElement = document.getElementById("water_temp");
const humElement = document.getElementById("humidity");
const phElement = document.getElementById("ph");
const ambientElement = document.getElementById("temperature");
const updateElement = document.getElementById("lastUpdate")


// MANAGE LOGIN/LOGOUT UI
const setupUI = (user) => {
  if (user) {
    //toggle UI elements
    loginElement.style.display = 'none';
    contentElement.style.display = 'block';
    authBarElement.style.display ='block';
    userDetailsElement.style.display ='block';
    userDetailsElement.innerHTML = user.email;


    // get user UID to get data from database
    var uid = user.uid;
    console.log(uid);

    var chartPath = 'UsersData/' + uid.toString() + '/charts/range';

    // Database references
    var chartRef = firebase.database().ref(chartPath);


let isFeeding = false; // Flag to track feeding state

document.getElementById('feednow').addEventListener('click', function () {
  if (isFeeding) return; // Exit if already feeding
  isFeeding = true; // Lock further clicks

  const feedBtn = document.getElementById('feednow');
  feedBtn.disabled = true;
  feedBtn.innerText = "Feeding...";

  statusRef.once("value").then((snapshot) => {
    if (snapshot.val() === true) {
      feedRef.set(1).then(() => {
        setTimeout(() => {
          alert('Feeding Completed!');
          feedBtn.disabled = false;
          feedBtn.innerText = "Feed Now";
          isFeeding = false; // Unlock after feeding is done
        }, 3000);
      });
    } else {
      alert('ESP32 is offline. Cannot feed now.');
      feedBtn.disabled = false;
      feedBtn.innerText = "Feed Now";
      isFeeding = false; // Also unlock on failure
    }
  });
});


// Listener for feedRef value changes

// Listener for feedRef value changes
feedRef.on("value", snapshot => {
  const feedingInProgress = snapshot.val() === 1;  // Track if feeding is in progress
  const feedBtn = document.getElementById('feednow');
  feedBtn.disabled = feedingInProgress; // Disable button if feeding is in progress
  feedBtn.innerText = feedingInProgress ? "Feeding..." : "Feed Now"; // Change button text accordingly
});



   
 // Fetch and display the schedule entries when the page loads
const tableBody = document.querySelector("#schedule-table tbody");

timersRef.on("child_added", child => {
  const { time, status } = child.val();

  // Format date and time to PHT
  const utcTime = new Date(time);
  const options = {
    weekday: 'long',  // Include the weekday
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Manila'
  };
  const formattedDateTime = utcTime.toLocaleString('en-US', options);

  // Create new row
  let newRow = tableBody.insertRow();
  newRow.setAttribute('data-key', child.key);

  let timeCell = newRow.insertCell(0);
  let statusCell = newRow.insertCell(1);
  let actionCell = newRow.insertCell(2);

  timeCell.textContent = formattedDateTime; // Date and time in one cell

  // Update status cell using the helper function
  updateStatusCell(statusCell, status);
  statusCell.setAttribute('data-status-cell', child.key); // Needed for updates

  let deleteButton = document.createElement("button");
  deleteButton.textContent = "🗑️";
  deleteButton.classList.add("delete-button");
  deleteButton.onclick = function () {
    newRow.remove();
    child.ref.remove();
  };

  actionCell.appendChild(deleteButton);
});


// Listen for child updates (status changes)
timersRef.on("child_changed", child => {
  const { status } = child.val();
  const row = document.querySelector(`tr[data-key="${child.key}"]`);
  if (row) {
    const statusCell = row.cells[1];
    updateStatusCell(statusCell, status);
  }
});

// Function to update the status text and color
function updateStatusCell(statusCell, status) {
  let displayText = "";
  let color = "";
  
  if (status === "done") {
    displayText = "✅ Done";
    color = "green";
  } else if (status === "updating") {
    displayText = "🔄 Updating";
    color = "orange";
  } else if (status === "offline") {
    displayText = "❌ Offline";
    color = "red"; // Highlight offline status in red
  } else {
    displayText = "🕒 Pending";
    color = "black";
  }
  
  statusCell.textContent = displayText;
  statusCell.style.color = color;
}




// Function to trigger feeding
function triggerFeeding(childRef) {
  statusRef.once("value").then(snapshot => {
    const isOnline = snapshot.val() === true; // isOnline is true if the ESP32 is online

    if (isOnline) {
      // Proceed with feeding if ESP32 is online
      childRef.update({ status: "updating" }).then(() => {
        feedRef.set(1).then(() => {
          console.log("🔄 Feeding triggered!");
          childRef.update({ status: "done" }); // Update status to 'done' after feeding is completed
        }).catch(err => {
          console.error("Error while setting feedRef:", err);
          childRef.update({ status: "offline" }); // Update status to offline on error
        });
      }).catch(err => {
        console.error("Error while updating status:", err);
      });
    } else {
      // If ESP32 is offline, set the status to "offline"
      console.log("❌ ESP32 is offline. Cannot trigger feeding.");
      childRef.update({ status: "offline" }); // Update status to "offline"
    }
  }).catch(err => {
    console.error("Error checking ESP32 status:", err);
  });
}





// Function to add a feeding entry
function addFeedingEntry(feedTime, type) {
  if (type === "Scheduled") {
    // Push to Firebase (no need to manipulate the DOM here)
    const localDate = new Date();
    const [hour, minute] = convertTo24Hour(feedTime).split(':');
    localDate.setHours(parseInt(hour), parseInt(minute), 0, 0);

    const utcTime = localDate.toISOString();

    let scheduleRef = firebase.database().ref(timersPath).push();
    scheduleRef.set({
      time: utcTime,
      status: "pending"
    });
  }
}

// Periodically check if feeding should be triggered
setInterval(() => {
  const now = new Date(); // Current local time

  timersRef.once("value").then(snapshot => {
    snapshot.forEach(child => {
      const { time, status } = child.val();
      const scheduledTime = new Date(time); // UTC time, no need to adjust manually

      // Check if the current time matches the scheduled time exactly (down to the second)
      if (now.getHours() === scheduledTime.getHours() &&
          now.getMinutes() === scheduledTime.getMinutes() &&
          now.getSeconds() === scheduledTime.getSeconds() &&
          status === "pending") {
        triggerFeeding(child.ref); // Trigger feeding only when the time is exactly matched
      }
    });
  });
}, 1000); // Check every second

// Convert 12-hour time to 24-hour format
function convertTo24Hour(timeString) {
  const [time, ampm] = timeString.split(" ");
  let [hours, minutes] = time.split(":");

  hours = parseInt(hours);
  if (ampm === "PM" && hours < 12) hours += 12;
  if (ampm === "AM" && hours === 12) hours = 0;

  return `${hours.toString().padStart(2, "0")}:${minutes}`;
}




document.getElementById("schedule-form").addEventListener("submit", function(event) {
  event.preventDefault();
  let feedTime = document.getElementById("feed-time").value;
  if (!feedTime) {
    alert("Please enter a time.");
    return;
  }
  
  // Ensure that uid is defined before calling addFeedingEntry
  if (typeof uid !== 'undefined') {
    addFeedingEntry(feedTime, "Scheduled", uid);
  } else {
    alert("User not authenticated, unable to proceed.");
  }

  document.getElementById("schedule-form").reset();
});




var lastOnlineRef = firebase.database().ref('UsersData/' + uid + '/lastOnline');

// Function to check if ESP32 is online based on lastOnline value
function checkESP32Status(lastOnline) {
  var currentTime = Date.now(); // Current timestamp

  // Check if the last update was more than 5 minutes ago
  if (currentTime - lastOnline > 5 * 60 * 1000) { // 5 minutes threshold
    // If the device is considered offline, set isOnline to false
    statusRef.set(false);
  } else {
    // Otherwise, set isOnline to true
    statusRef.set(true);
  }
}

// Set up a listener to detect changes to the lastOnline field in real-time
lastOnlineRef.on('value', function(snapshot) {
  var lastOnline = snapshot.val();

  // Only check if the value exists (to avoid errors if the data is not yet set)
  if (lastOnline !== null) {
    checkESP32Status(lastOnline);
  }
});

    
    
    
    
    // CHARTS
    // Number of readings to plot on charts
    var chartRange = 0;
    // Get number of readings to plot saved on database (runs when the page first loads and whenever there's a change in the database)
    chartRef.on('value', snapshot =>{
      chartRange = Number(snapshot.val());
      console.log(chartRange);
      // Delete all data from charts to update with new values when a new range is selected
      chartW.destroy();
      chartP.destroy();
      chartH.destroy();
      chartT.destroy();
    

      // Render new charts to display new range of data
      chartW = createWaterTemperatureChart();
      chartP = createpHChart();
      chartH = createHumidityChart();
      chartT = createAmbientTemperatureChart();


      // Update the charts with the new range
      // Get the latest readings and plot them on charts (the number of plotted readings corresponds to the chartRange value)
      dbRef.orderByKey().limitToLast(chartRange).on('child_added', snapshot =>{
        var jsonData = snapshot.toJSON(); // example: {temperature: 25.02, humidity: 50.20, pressure: 1008.48, timestamp:1641317355}
        // Save values on variables
        var water_temp = jsonData.water_temp;
        var humidity = jsonData.humidity;
        var ph = jsonData.ph;
        var temperature = jsonData.temperature;
        var timestamp = jsonData.timestamp;
        // Plot the values on the charts
        plotValues(chartW, timestamp, water_temp);
        plotValues(chartH, timestamp, humidity);
        plotValues(chartP, timestamp, ph);
        plotValues(chartT, timestamp, temperature);  
      
       
      });
    });




    // Update database with new range (input field)
    chartsRangeInputElement.onchange = () =>{
      chartRef.set(chartsRangeInputElement.value);
    };


    //CHECKBOXES
    // Checbox (cards for sensor readings)
    cardsCheckboxElement.addEventListener('change', (e) =>{
      if (cardsCheckboxElement.checked) {
        cardsReadingsElement.style.display = 'block';
      }
      else{
        cardsReadingsElement.style.display = 'none';
      }
    });
    // Checbox (gauges for sensor readings)
 //  gaugesCheckboxElement.addEventListener('change', (e) =>{
    //  if (gaugesCheckboxElement.checked) {
       // gaugesReadingsElement.style.display = 'block';
 //     }
   //   else{
    //    gaugesReadingsElement.style.display = 'none';
     // }
   // });
    // Checbox (charta for sensor readings)
    chartsCheckboxElement.addEventListener('change', (e) =>{
      if (chartsCheckboxElement.checked) {
        chartsDivElement.style.display = 'block';
      }
      else{
        chartsDivElement.style.display = 'none';
      }
    });




    // CARDS
    // Get the latest readings and display on cards
    dbRef.orderByKey().limitToLast(1).on('child_added', snapshot => {
      var jsonData = snapshot.toJSON();
    
      var water_temp = parseFloat(jsonData.water_temp);
      var humidity = parseFloat(jsonData.humidity);
      var ph = parseFloat(jsonData.ph);
      var temperature = parseFloat(jsonData.temperature);
      var timestamp = jsonData.timestamp;
    
      // Function to check if value is valid
      const isValid = (val) => !isNaN(val) && val !== -127;
    
      // Check if the pH value is within the valid range
      const isValidPH = (val) => val >= 0 && val <= 14;
    
      // Update DOM elements
      water_tempElement.innerHTML = isValid(water_temp) ? `${water_temp.toFixed(2)} ` : "N/A";
      humElement.innerHTML = isValid(humidity) ? `${humidity.toFixed(2)} ` : "N/A";
      phElement.innerHTML = isValidPH(ph) && isValid(ph) ? `${ph.toFixed(2)} ` : "N/A ";
      ambientElement.innerHTML = isValid(temperature) ? `${temperature.toFixed(2)} ` : "N/A";
    
      updateElement.innerHTML = epochToDateTime(timestamp);
    });


 // DELETE DATA
    // Add event listener to open modal when click on "Delete Data" button
    deleteButtonElement.addEventListener('click', e =>{
      console.log("Remove data");
      e.preventDefault;
      deleteModalElement.style.display="block";
    });




    // Add event listener when delete form is submited
    deleteDataFormElement.addEventListener('submit', (e) => {
      // delete data (readings)
      dbRef.remove();
    });



    // TABLE
   
var lastReadingTimestamp; // saves last timestamp displayed on the table

// Define optimal ranges for each parameter
var optimalRanges = {
  water_temp: { min: 18, max: 30 },  // Example: Water temp should be between 18°C and 30°C
  ph: { min: 6.5, max: 7.5 },       // pH should be between 6.5 and 7.5
  humidity: { min: 30, max: 60 },    // Humidity should be between 30% and 60%
  temperature: { min: 20, max: 25 }  // Temperature should be between 20°C and 25°C
};

// Function that creates the table with the first 100 readings
function createTable() {
  var firstRun = true;
  dbRef.orderByKey().limitToLast(100).on('child_added', function(snapshot) {
    if (snapshot.exists()) {
      var jsonData = snapshot.toJSON();
      console.log(jsonData);

      var water_temp = jsonData.water_temp;
      var humidity = jsonData.humidity;
      var ph = jsonData.ph;
      var temperature = jsonData.temperature;
      var timestamp = jsonData.timestamp;
      var content = '';

      // Color-coding logic (text color)
      var waterTempClass = getColorClass(water_temp, 'water_temp');
      var phClass = getColorClass(ph, 'ph');
      var humidityClass = getColorClass(humidity, 'humidity');
      var tempClass = getColorClass(temperature, 'temperature');

      // Create table row content with color-coded text in cells
      content += '<tr>';
      content += `<td>${epochToDateTime(timestamp)}</td>`;
      content += `<td class="${waterTempClass}">${water_temp}</td>`;
      content += `<td class="${phClass}">${ph}</td>`;
      content += `<td class="${humidityClass}">${humidity}</td>`;
      content += `<td class="${tempClass}">${temperature}</td>`;
      content += '</tr>';

      $('#tbody').prepend(content);

      // Save lastReadingTimestamp --> corresponds to the first timestamp on the returned snapshot data
      if (firstRun) {
        lastReadingTimestamp = timestamp;
        firstRun = false;
        console.log(lastReadingTimestamp);
      }
    }
  });
}

// Helper function to determine color class based on the reading and optimal range
function getColorClass(value, parameter) {
  // Check if the value is NaN or invalid
  if (isNaN(value) || value === null || value === undefined) {
    return 'error'; // Invalid values (NaN, null, undefined)
  }

  var range = optimalRanges[parameter];
  if (value < range.min) {
    return 'low'; // Exceeds low threshold
  } else if (value > range.max) {
    return 'high'; // Exceeds high threshold
  } else {
    return 'optimal'; // Within the optimal range
  }
}


    // append readings to table (after pressing More results... button)
    function appendToTable(){
      var dataList = []; // saves list of readings returned by the snapshot (oldest-->newest)
      var reversedList = []; // the same as previous, but reversed (newest--> oldest)
      console.log("APEND");
      dbRef.orderByKey().limitToLast(100).endAt(lastReadingTimestamp).once('value', function(snapshot) {
        // convert the snapshot to JSON
        if (snapshot.exists()) {
          snapshot.forEach(element => {
            var jsonData = element.toJSON();
            dataList.push(jsonData); // create a list with all data
          });
          lastReadingTimestamp = dataList[0].timestamp; //oldest timestamp corresponds to the first on the list (oldest --> newest)
          reversedList = dataList.reverse(); // reverse the order of the list (newest data --> oldest data)




          var firstTime = true;
          // loop through all elements of the list and append to table (newest elements first)
          reversedList.forEach(element =>{
            if (firstTime){ // ignore first reading (it's already on the table from the previous query)
              firstTime = false;
            }
            else{
              var water_temp = element.water_temp;
              var humidity = element.humidity;
              var ph = element.ph;
              var temperature = element.temperature;
          
              var timestamp = element.timestamp;
              var content = '';
              content += '<tr>';
              content += '<td>' + epochToDateTime(timestamp) + '</td>';
              content += '<td>' + water_temp + '</td>';
              content += '<td>' + ph + '</td>';
              content += '<td>' + humidity + '</td>';
              content += '<td>' + temperature+ '</td>';
              content += '</tr>';
              $('#tbody').append(content);
            }
          });
        }
      });
    }




   




    viewDataButtonElement.addEventListener('click', (e) =>{
      // Toggle DOM elements
      tableContainerElement.style.display = 'block';
      viewDataButtonElement.style.display ='none';
      hideDataButtonElement.style.display ='inline-block';
      loadDataButtonElement.style.display = 'inline-block'
      createTable();
    });




    loadDataButtonElement.addEventListener('click', (e) => {
      appendToTable();
    });




    hideDataButtonElement.addEventListener('click', (e) => {
      tableContainerElement.style.display = 'none';
      viewDataButtonElement.style.display = 'inline-block';
      hideDataButtonElement.style.display = 'none';
    });




  // IF USER IS LOGGED OUT
  } else{
    // toggle UI elements
    loginElement.style.display = 'block';
    authBarElement.style.display ='none';
    userDetailsElement.style.display ='none';
    contentElement.style.display = 'none';
  }
}




document.addEventListener("DOMContentLoaded", function () {
  const sidebar = document.querySelector(".sidebar");
  const resizer = document.querySelector(".sidebar-resizer");




  let isResizing = false;




  resizer.addEventListener("mousedown", function (e) {
      isResizing = true;
      document.addEventListener("mousemove", resizeSidebar);
      document.addEventListener("mouseup", stopResizing);
  });




  function resizeSidebar(e) {
      if (isResizing) {
          let newWidth = e.clientX;
          if (newWidth > 200 && newWidth < 400) {
              sidebar.style.width = newWidth + "px";
          }
      }
  }




  function stopResizing() {
      isResizing = false;
      document.removeEventListener("mousemove", resizeSidebar);
      document.removeEventListener("mouseup", stopResizing);
  }
});



// Reference to the feeding schedule in Firebase
//const feedingRef = firebase.database().ref('UsersData/' + uid.toString() + '/feedingSchedule');


// Schedule Feeding Form Submission
//document.getElementById('schedule-form').addEventListener('submit', function(event) {
  //event.preventDefault();
 
  //const time = document.getElementById('feed-time').value;
  //const amount = document.getElementById('feed-amount').value;

  // Push new schedule to Firebase
  //feedingRef.push({
    //time: time,
    //amount: amount
  //});

  //alert('Feeding Scheduled!');
  //document.getElementById('schedule-form').reset();
//});


// Retrieve and Display Scheduled Feedings
//feedingRef.on('value', function(snapshot) {
  //const scheduleTable = document.getElementById('schedule-table');
 
  // Clear existing rows (except headers)
  //scheduleTable.innerHTML = `
    //<tr>
      //<th>Time</th>
      //<th>Amount (g)</th>
    //</tr>`;
 
  //snapshot.forEach(function(childSnapshot) {
    //const schedule = childSnapshot.val();
    //const row = scheduleTable.insertRow();
    //row.innerHTML = `<td>${schedule.time}</td><td>${schedule.amount}g</td>`;
  //});
//});



