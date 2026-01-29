document.addEventListener("DOMContentLoaded", function () {

  const sensorRef = firebase.database().ref("sensor_reading");
  const manualRef = firebase.database().ref("manual_readings");

  /* -------------------------------
       SHOW LATEST SENSOR READING
  --------------------------------*/
  sensorRef.on("value", (snapshot) => {
    const data = snapshot.val();
    if (!data) return console.log("❌ No sensor_reading data.");

    const dates = Object.keys(data).sort();
    const latestDate = dates[dates.length - 1];

    const times = Object.keys(data[latestDate]).sort();
    const latestTime = times[times.length - 1];

    const latest = data[latestDate][latestTime];

    if (!latest) return;

    document.getElementById("soil_moistures").textContent =
      (latest.moisture ?? "-") + " %";
    document.getElementById("nitrogen").textContent = latest.N ?? "-";
    document.getElementById("phosphorus").textContent = latest.P ?? "-";
    document.getElementById("potassium").textContent = latest.K ?? "-";

    console.log("Latest reading:", latestDate, latestTime, latest);
  });

  /* -------------------------------
       CREATE CHARTS + TABLE
  --------------------------------*/
  sensorRef.on("value", (snapSensor) => {
    const sensor_reading = snapSensor.val();
    if (!sensor_reading) return console.log("❌ No sensor data.");

    manualRef.on("value", (snapManual) => {
      const manual_readings = snapManual.val() || {};

      const timestamps = [];
      const N_sensor = [], P_sensor = [], K_sensor = [], Moisture_sensor = [];
      const N_manual = [], P_manual = [], K_manual = [], Moisture_manual = [];

      /* -------------------------------------
           LOOP SENSOR DATA SAFELY
      --------------------------------------*/
      Object.keys(sensor_reading).forEach((date) => {
        const dayData = sensor_reading[date];
        if (!dayData) return;

        Object.keys(dayData).forEach((time) => {
          const s = dayData[time];
          if (!s) return;

          timestamps.push(`${date} ${time}`);

          // Sensor values
          N_sensor.push(s.N ?? null);
          P_sensor.push(s.P ?? null);
          K_sensor.push(s.K ?? null);
          Moisture_sensor.push(s.moisture ?? null);

          // Safe manual reading
          const m =
            manual_readings[date] &&
            manual_readings[date][time]
              ? manual_readings[date][time]
              : { N: null, P: null, K: null, moisture: null };

          N_manual.push(m.N);
          P_manual.push(m.P);
          K_manual.push(m.K);
          Moisture_manual.push(m.moisture);
        });
      });

      /* -------------------------------------
           CHART FUNCTION
      --------------------------------------*/
      function createChart(container, title, data1, data2, color1, color2) {
        Highcharts.chart(container, {
          chart: { type: "line" },
          title: { text: title },
          xAxis: { categories: timestamps },
          yAxis: { title: { text: title } },
          series: [
            { name: "Sensor " + title, data: data1, color: color1 },
            { name: "Manual " + title, data: data2, color: color2 },
          ],
          credits: { enabled: false },
        });
      }

      const IDEAL_RANGES = {
        N:        { min: 20,  max: 50,  label: "Ideal N (ppm)" },
        P:        { min: 15,  max: 40,  label: "Ideal P (ppm)" },
        K:        { min: 30,  max: 60,  label: "Ideal K (ppm)" },
        Moisture: { min: 60,  max: 100, label: "Ideal Moisture" }
      };

      function createChart(container, title, data1, data2, color1, color2, rangeKey) {
        const range = IDEAL_RANGES[rangeKey];

        Highcharts.chart(container, {
          chart: { type: "line" },
          title: { text: title },

          xAxis: { categories: timestamps },

          yAxis: {
            title: { text: title },

            plotBands: range ? [{
              from: range.min,
              to: range.max,
              color: 'rgba(0, 200, 0, 0.15)',
              label: {
                text: range.label,
                style: { fontWeight: 'bold', color: '#006400' }
              }
            }] : []
          },

          series: [
            { name: "Sensor " + title, data: data1, color: color1 },
            { name: "Manual " + title, data: data2, color: color2 }
          ],

          credits: { enabled: false }
        });
      }


      /* -------------------------------------
           DRAW ALL CHARTS
      --------------------------------------*/
      createChart("chart-N", "Nitrogen (N)", N_sensor, N_manual, "#ff7f50", "#ffcccc", "N");
      createChart("chart-P", "Phosphorus (P)", P_sensor, P_manual, "#32a852", "#99e699", "P");
      createChart("chart-K", "Potassium (K)", K_sensor, K_manual, "#e1a437", "#f5e0a1", "K");
      createChart("chart-Moisture", "Soil Moisture (%)", Moisture_sensor, Moisture_manual, "#00add6", "#99ddff", "Moisture");


      /* -------------------------------------
           FILL HTML TABLE
      --------------------------------------*/
      const tbody = document.getElementById("tbody");
      tbody.innerHTML = "";

      timestamps.forEach((ts, i) => {
        const row = document.createElement("tr");

        row.innerHTML = `
          <td>${ts}</td>
          <td>${N_sensor[i]} / ${N_manual[i]}</td>
          <td>${P_sensor[i]} / ${P_manual[i]}</td>
          <td>${K_sensor[i]} / ${K_manual[i]}</td>
          <td>${Moisture_sensor[i]} / ${Moisture_manual[i]}</td>
        `;

        tbody.appendChild(row);
      });

      // Show containers
      document.getElementById("charts-div").style.display = "block";
      document.getElementById("table-container").style.display = "block";
    });
  });
});
