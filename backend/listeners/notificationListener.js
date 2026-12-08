const parcelEvents = require('../events/parcelEvents');

/**
 * Simulates an asynchronous SMS notification for a newly booked parcel.
 * Errors are caught and logged so they never crash the server.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start | trackingId=${trackingId} | to=${email || 'customer'} | dest=${destinationCity} | ${new Date().toISOString()}`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[NOTIFY] done  | trackingId=${trackingId} | SMS sent | ${new Date().toISOString()}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error | trackingId=${trackingId} | ${err.message}`);
  }
});
