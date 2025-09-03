const { SerialPort } = require("serialport");
const HM_TRP_RS485 = require("../lib/HM_TRP_RS485");

const device = new HM_TRP_RS485();

const port = new SerialPort(
  {
    path: "COM6",
    baudRate: 9600,
  },
  async (err) => {
    if (err) {
      return console.error("Error opening serial port: ", err.message);
    }
    console.log("Serial port is open");

    device.setPort(port);

    let data = await device.readConfiguration();
    console.log("Configuration before update: ", data);

    // await device.factoryReset();
    // await device.setTransmissionPower(3);
    // await device.setWirelessDataRate(14400);
    // await device.setFrequencyDeviation(10);
    // await device.setReceivingBandwidth(30);
    // await device.setWorkingFrequency(434040e3 + 15e3);
    // await device.setRS485TransferSpeed(2400);

    data = await device.readConfiguration();
    console.log("Configuration after update: ", data);
  }
);

port.on("data", function (data) {
  console.log("Serial data:", data);
});

port.on("error", function (err) {
  console.error("Serial port error: ", err.message);
});
