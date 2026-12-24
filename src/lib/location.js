/**
 * The most exact position this device can give within a few seconds.
 * The first answer of a phone is often hundreds of metres off, so wait for a better one.
 */
export function currentPosition({ wanted = 50, seconds = 15 } = {}) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("This browser cannot tell your location."));
      return;
    }

    let best = null;

    const finish = (error) => {
      navigator.geolocation.clearWatch(watch);
      clearTimeout(timer);
      if (best) resolve(best);
      else reject(new Error(error));
    };

    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (!best || coords.accuracy < best.accuracy) {
          best = { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy };
        }
        if (best.accuracy <= wanted) finish();
      },
      (error) =>
        finish(
          error.code === error.PERMISSION_DENIED
            ? "Your location is blocked. Allow location for this website in the browser settings, then try again."
            : "Your location could not be found. Turn on GPS and try again."
        ),
      { enableHighAccuracy: true, maximumAge: 0, timeout: seconds * 1000 }
    );

    const timer = setTimeout(() => finish("Your location could not be found. Turn on GPS and try again."), seconds * 1000);
  });
}

export const mapUrl = (latitude, longitude) => `https://www.google.com/maps?q=${latitude},${longitude}`;
