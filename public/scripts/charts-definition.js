// Create the charts when the web page loads
window.addEventListener('load', onload);

function onload(event){
  chartW = createWaterTemperatureChart();
  chartP = createpHChart();
  chartH = createHumidityChart();
  chartT = createAmbientTemperatureChart();
 
}

// Create Temperature Chart
// Function to create the water temperature chart
function createWaterTemperatureChart() {    
  return Highcharts.stockChart('chart-WaterTemperatures', {
      chart: {
          type: 'spline'
      },
      time: {
          useUTC: false
      },
      rangeSelector: {
          allButtonsEnabled: true,
          buttons: [
              {
                  type: 'minute',
                  count: 5,
                  text: '5M',
                  dataGrouping: {
                      forced: true,
                      units: [['minute', [5]]]
                  }
              },
              {
                  type: 'minute',
                  count: 30,
                  text: '30M',
                  dataGrouping: {
                      forced: true,
                      units: [['minute', [30]]]
                  }
              },
              {
                  type: 'hour',
                  count: 1,
                  text: '1H',
                  dataGrouping: {
                      forced: true,
                      units: [['hour', [1]]]
                  }
              },
              {
                  type: 'day',
                  count: 3,
                  text: '3D',
                  dataGrouping: {
                      forced: true,
                      units: [['day', [3]]]
                  }
              },
              {
                  type: 'week',
                  count: 1,
                  text: '7D',
                  dataGrouping: {
                      forced: true,
                      units: [['day', [7]]]
                  }
              },
              {
                  type: 'all',
                  text: 'ALL'
              }
          ],
          selected: 2
      },
      title: {
          text: undefined
      },
      series: [{
          name: 'DS18B20 Water Temperature',
          data: [],
          color: '#ff7f50',
          tooltip: {
              valueDecimals: 2,
              valueSuffix: ' °C'
          }
      }],
      xAxis: {
          type: 'datetime',
          dateTimeLabelFormats: { second: '%H:%M:%S' }
      },
      yAxis: {
          title: {
              text: 'Water Temperature (°C)'
          }
      },
      credits: {
          enabled: false
      }
  });
}
// Create pH Level Chart
// Function to create the pH level chart
function createpHChart() {
  return Highcharts.stockChart('chart-pH', {
      chart: {
          type: 'spline'
      },
      time: {
          useUTC: false
      },
      rangeSelector: {
          allButtonsEnabled: true,
          buttons: [
              {
                  type: 'minute',
                  count: 5,
                  text: '5M',
                  dataGrouping: {
                      forced: true,
                      units: [['minute', [5]]]
                  }
              },
              {
                  type: 'minute',
                  count: 30,
                  text: '30M',
                  dataGrouping: {
                      forced: true,
                      units: [['minute', [30]]]
                  }
              },
              {
                  type: 'hour',
                  count: 1,
                  text: '1H',
                  dataGrouping: {
                      forced: true,
                      units: [['hour', [1]]]
                  }
              },
              {
                  type: 'day',
                  count: 3,
                  text: '3D',
                  dataGrouping: {
                      forced: true,
                      units: [['day', [3]]]
                  }
              },
              {
                  type: 'week',
                  count: 1,
                  text: '7D',
                  dataGrouping: {
                      forced: true,
                      units: [['day', [7]]]
                  }
              },
              {
                  type: 'all',
                  text: 'ALL'
              }
          ],
          selected: 2
      },
      title: {
          text: undefined
      },
      series: [{
          name: 'DFRobot pH',
          data: [],
          color: '#32a852',
          tooltip: {
              valueDecimals: 2,
              valueSuffix: ' pH'
          }
      }],
      xAxis: {
          type: 'datetime',
          dateTimeLabelFormats: { second: '%H:%M:%S' }
      },
      yAxis: {
          title: {
              text: 'pH level'
          }
      },
      credits: {
          enabled: false
      }
  });
}

// Create Humidity Chart

// Function to create the humidity chart
function createHumidityChart() {
  return Highcharts.stockChart('chart-Humidity', {
      chart: { 
          type: 'spline'
      },
      time: {
        useUTC: false
    },
      rangeSelector: {
          allButtonsEnabled: true,
          buttons: [
              {
                  type: 'minute',
                  count: 5,
                  text: '5M',
                  dataGrouping: {
                      forced: true,
                      units: [['minute', [5]]]
                  }
              },
              {
                  type: 'minute',
                  count: 30,
                  text: '30M',
                  dataGrouping: {
                      forced: true,
                      units: [['minute', [30]]]
                  }
              },
              {
                  type: 'hour',
                  count: 1,
                  text: '1H',
                  dataGrouping: {
                      forced: true,
                      units: [['hour', [1]]]
                  }
              },
              {
                  type: 'day',
                  count: 3,
                  text: '3D',
                  dataGrouping: {
                      forced: true,
                      units: [['day', [3]]]
                  }
              },
              {
                  type: 'week',
                  count: 1,
                  text: '7D',
                  dataGrouping: {
                      forced: true,
                      units: [['day', [7]]]
                  }
              },
              {
                  type: 'all',
          text: 'ALL',
                        }
          ],
          selected: 2
      },
      title: { 
          text: undefined
      },
      series: [{
          name: 'DHT22',
          data: [],
          color: '#50b8b4',
          tooltip: {
              valueDecimals: 2,
              valueSuffix: ' %'
          }
      }],
      xAxis: {
          type: 'datetime',
          dateTimeLabelFormats: { second: '%H:%M:%S' }
      },
      yAxis: {
          title: { text: 'Humidity (%)' }
      },
      credits: { enabled: false }
  });
}



// Create Ambient Temperature Chart
// Function to create the Ambient Temperature chart
function createAmbientTemperatureChart() {
  return Highcharts.stockChart('chart-AmbientTemperature', {
      chart: {
          type: 'spline'
      },
      time: {
          useUTC: false
      },
      rangeSelector: {
          allButtonsEnabled: true,
          buttons: [
              {
                  type: 'minute',
                  count: 5,
                  text: '5M',
                  dataGrouping: {
                      forced: true,
                      units: [['minute', [5]]]
                  }
              },
              {
                  type: 'minute',
                  count: 30,
                  text: '30',
                  dataGrouping: {
                      forced: true,
                      units: [['minute', [30]]]
                  }
              },
              {
                  type: 'hour',
                  count: 1,
                  text: '1H',
                  dataGrouping: {
                      forced: true,
                      units: [['hour', [1]]]
                  }
              },
              {
                  type: 'day',
                  count: 3,
                  text: '3D',
                  dataGrouping: {
                      forced: true,
                      units: [['day', [3]]]
                  }
              },
              {
                  type: 'week',
                  count: 1,
                  text: '7D',
                  dataGrouping: {
                      forced: true,
                      units: [['day', [7]]]
                  }
              },
              {
                  type: 'all',
                  text: 'ALL'
              }
          ],
          selected: 2
      },
      title: {
          text: undefined
      },
      series: [{
          name: 'DHT22',
          data: [],
          color: '#FFA500',
          tooltip: {
              valueDecimals: 2,
              valueSuffix: ' °C'
          }
      }],
      xAxis: {
          type: 'datetime',
          dateTimeLabelFormats: { second: '%H:%M:%S' }
      },
      yAxis: {
          title: {
              text: 'Ambient Temperature (°C)'
          }
      },
      credits: {
          enabled: false
      }
  });
}