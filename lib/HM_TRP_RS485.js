const { SerialPort } = require("serialport");

class HM_TRP_RS485 {
  constructor(timeout = 3000) {
    this.timeout = timeout;
  }
  /**
   * @param {SerialPort} port
   */
  setPort(port) {
    this.port = port;
  }

  async factoryReset() {
    await this._sendCommand(0xf0);
  }

  async setWorkingFrequency(freqHz) {
    if (freqHz < 414000000 || freqHz > 454000000) {
      throw new Error("Invalid working frequency");
    }
    const buf = Buffer.alloc(4);
    buf.writeUInt32BE(freqHz, 0);
    await this._sendCommand(0xd2, buf);
  }

  async setWirelessDataRate(baud) {
    if (baud < 1200 || baud > 115200) {
      throw new Error("Invalid baud rate");
    }
    const buf = Buffer.alloc(4);
    buf.writeUInt32BE(baud, 0);
    await this._sendCommand(0xc3, buf);
  }

  async setReceivingBandwidth(bwKhz) {
    if (bwKhz < 10 || bwKhz > 620) {
      throw new Error("Invalid receiving bandwidth");
    }
    const buf = Buffer.alloc(2);
    buf.writeUInt16BE(bwKhz, 0);
    await this._sendCommand(0xb4, buf);
  }

  async setFrequencyDeviation(freqKhz) {
    if (freqKhz < 10 || freqKhz > 160) {
      throw new Error("Invalid deviation frequency");
    }
    const buf = Buffer.alloc(1);
    buf.writeUInt8(freqKhz, 0);
    await this._sendCommand(0xa5, buf);
  }

  async setTransmissionPower(powerLevel) {
    if (powerLevel < 0 || powerLevel > 7) {
      throw new Error("Invalid power level");
    }
    await this._sendCommand(0x96, Buffer.from([powerLevel]));
  }

  async setRS485TransferSpeed(baud) {
    if (baud < 1200 || baud > 115200) {
      throw new Error("Invalid RS-485 transfer speed");
    }
    const buf = Buffer.alloc(4);
    buf.writeUInt32BE(baud, 0);
    await this._sendCommand(0x1e, buf);
  }

  /**
   * Factory config (after buying the module):
   * <Buffer 19 de 50 80 00 00 25 80 00 69 23 07 00 00 25 80>
   * | Offset | Size (Bytes) | Unit | Type   | Name           | Description         |
   * |--------|--------------|-------|--------|---------------|---------------------|
   * | 0      | 4            | Hz    | uint32 | f_working     | Working frequency   |
   * | 4      | 4            | bps   | uint32 | baud_wireless | Wireless data rate  |
   * | 8      | 2            | kHz   | uint16 | bw_rx         | Receiving bandwidth |
   * | 10     | 1            | kHz   | uint8  | f_dev         | Frequency deviation |
   * | 11     | 1            | 0-7   | uint8  | p_tx          | Transmission power  |
   * | 12     | 4            | bps   | uint32 | baud_rs485    | RS-485 speed        |
   */
  async readConfiguration() {
    const buf = await this._sendCommand(0xe1, undefined, false);
    const f_working = buf.readUInt32BE(0);
    const baud_wireless = buf.readUInt32BE(4);
    const bw_rx = buf.readUInt16BE(8);
    const f_dev = buf.readUInt8(10);
    const p_tx = buf.readUInt8(11);
    const baud_rs485 = buf.readUInt32BE(12);
    return {
      f_working,
      baud_wireless,
      bw_rx,
      f_dev,
      p_tx,
      baud_rs485,
    };
  }

  /**
   * @param {number} op
   * @param {Buffer | undefined} payload
   * @param {boolean} ack
   * @returns {Promise<Buffer, Error>}
   */
  _sendCommand(op, payload, ack = true) {
    return Promise.race([
      new Promise((resolve, reject) => {
        const onData = (data) => {
          this.port.off("data", onData);
          if (ack) {
            if (!data.equals(Buffer.from([0x4f, 0x4b, 0xd, 0xa]))) {
              reject(new Error("Command failed"));
              return;
            }
          }
          resolve(data);
        };
        this.port.on("data", onData);
        this.port.write(this._createCommand(op, payload), (err) => {
          if (err) {
            this.port.off("data", onData);
            reject(err);
          }
        });
      }),
      new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error("Command timeout"));
        }, this.timeout);
      }),
    ]);
  }

  /**
   * @param {number} op
   * @param {Buffer | undefined} payload
   * @returns {Buffer}
   */
  _createCommand(op, payload) {
    const buf = Buffer.concat([Buffer.from([0xaa, 0xfa]), Buffer.from([op])], 3);
    if (Buffer.isBuffer(payload)) {
      return Buffer.concat([buf, payload], buf.length + payload.length);
    }
    return buf;
  }
}

module.exports = HM_TRP_RS485;
