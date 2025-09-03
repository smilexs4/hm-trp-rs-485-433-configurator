# HM-TRP-RS-485-433 Configurator

![HM-TRP-RS-485-433 Module](./assets/HM-TRP-RS485-433.png)

A Node.js library and example script for configuring the HM-TRP-RS-485-433 transceiver module via serial port.

## Features

- Read and update module configuration (frequency, data rate, bandwidth, power, etc.)
- Factory reset support
- Example usage script

## Usage

To configure the module, pull the **CONFIG** pin to **GND**. This puts the module into configuration mode, allowing it to be configured via the RS-485 line instead of transmitting data via radio.
