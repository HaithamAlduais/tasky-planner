// Private read-only Dot preview. Includes adhan under the license below.
// The MIT License (MIT)
// 
// Copyright (c) 2016 Batoul Apps
// 
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
// 
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
// 
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
// 

// dot-tasky-preview.mjs

// node_modules/adhan/lib/esm/Madhab.js
var Madhab = {
  Shafi: "shafi",
  Hanafi: "hanafi"
};
function shadowLength(madhab) {
  switch (madhab) {
    case Madhab.Shafi:
      return 1;
    case Madhab.Hanafi:
      return 2;
    default:
      throw "Invalid Madhab";
  }
}

// node_modules/adhan/lib/esm/HighLatitudeRule.js
var HighLatitudeRule = {
  MiddleOfTheNight: "middleofthenight",
  SeventhOfTheNight: "seventhofthenight",
  TwilightAngle: "twilightangle",
  recommended(coordinates) {
    if (coordinates.latitude > 48) {
      return HighLatitudeRule.SeventhOfTheNight;
    } else {
      return HighLatitudeRule.MiddleOfTheNight;
    }
  }
};
var HighLatitudeRule_default = HighLatitudeRule;

// node_modules/adhan/lib/esm/Coordinates.js
var Coordinates = class {
  constructor(latitude, longitude) {
    this.latitude = latitude;
    this.longitude = longitude;
  }
};

// node_modules/adhan/lib/esm/Rounding.js
var Rounding = {
  Nearest: "nearest",
  Up: "up",
  None: "none"
};

// node_modules/adhan/lib/esm/DateUtils.js
function dateByAddingDays(date, days) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate() + days;
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  return new Date(year, month, day, hours, minutes, seconds);
}
function dateByAddingMinutes(date, minutes) {
  return dateByAddingSeconds(date, minutes * 60);
}
function dateByAddingSeconds(date, seconds) {
  return new Date(date.getTime() + seconds * 1e3);
}
function roundedMinute(date, rounding = Rounding.Nearest) {
  const seconds = date.getUTCSeconds();
  let offset = seconds >= 30 ? 60 - seconds : -1 * seconds;
  if (rounding === Rounding.Up) {
    offset = 60 - seconds;
  } else if (rounding === Rounding.None) {
    offset = 0;
  }
  return dateByAddingSeconds(date, offset);
}
function isLeapYear(year) {
  if (year % 4 !== 0) {
    return false;
  }
  if (year % 100 === 0 && year % 400 !== 0) {
    return false;
  }
  return true;
}
function dayOfYear(date) {
  let returnedDayOfYear = 0;
  const feb = isLeapYear(date.getFullYear()) ? 29 : 28;
  const months = [31, feb, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  for (let i = 0; i < date.getMonth(); i++) {
    returnedDayOfYear += months[i];
  }
  returnedDayOfYear += date.getDate();
  return returnedDayOfYear;
}
function isValidDate(date) {
  return date instanceof Date && !isNaN(date.valueOf());
}

// node_modules/adhan/lib/esm/MathUtils.js
function degreesToRadians(degrees) {
  return degrees * Math.PI / 180;
}
function radiansToDegrees(radians) {
  return radians * 180 / Math.PI;
}
function normalizeToScale(num, max) {
  return num - max * Math.floor(num / max);
}
function unwindAngle(angle) {
  return normalizeToScale(angle, 360);
}
function quadrantShiftAngle(angle) {
  if (angle >= -180 && angle <= 180) {
    return angle;
  }
  return angle - 360 * Math.round(angle / 360);
}

// node_modules/adhan/lib/esm/Shafaq.js
var Shafaq = {
  // General is a combination of Ahmer and Abyad.
  General: "general",
  // Ahmer means the twilight is the red glow in the sky. Used by the Shafi, Maliki, and Hanbali madhabs.
  Ahmer: "ahmer",
  // Abyad means the twilight is the white glow in the sky. Used by the Hanafi madhab.
  Abyad: "abyad"
};

// node_modules/adhan/lib/esm/Astronomical.js
var Astronomical = {
  /* The geometric mean longitude of the sun in degrees. */
  meanSolarLongitude(julianCentury) {
    const T = julianCentury;
    const term1 = 280.4664567;
    const term2 = 36000.76983 * T;
    const term3 = 3032e-7 * Math.pow(T, 2);
    const L0 = term1 + term2 + term3;
    return unwindAngle(L0);
  },
  /* The geometric mean longitude of the moon in degrees. */
  meanLunarLongitude(julianCentury) {
    const T = julianCentury;
    const term1 = 218.3165;
    const term2 = 481267.8813 * T;
    const Lp = term1 + term2;
    return unwindAngle(Lp);
  },
  ascendingLunarNodeLongitude(julianCentury) {
    const T = julianCentury;
    const term1 = 125.04452;
    const term2 = 1934.136261 * T;
    const term3 = 20708e-7 * Math.pow(T, 2);
    const term4 = Math.pow(T, 3) / 45e4;
    const Omega = term1 - term2 + term3 + term4;
    return unwindAngle(Omega);
  },
  /* The mean anomaly of the sun. */
  meanSolarAnomaly(julianCentury) {
    const T = julianCentury;
    const term1 = 357.52911;
    const term2 = 35999.05029 * T;
    const term3 = 1537e-7 * Math.pow(T, 2);
    const M = term1 + term2 - term3;
    return unwindAngle(M);
  },
  /* The Sun's equation of the center in degrees. */
  solarEquationOfTheCenter(julianCentury, meanAnomaly) {
    const T = julianCentury;
    const Mrad = degreesToRadians(meanAnomaly);
    const term1 = (1.914602 - 4817e-6 * T - 14e-6 * Math.pow(T, 2)) * Math.sin(Mrad);
    const term2 = (0.019993 - 101e-6 * T) * Math.sin(2 * Mrad);
    const term3 = 289e-6 * Math.sin(3 * Mrad);
    return term1 + term2 + term3;
  },
  /* The apparent longitude of the Sun, referred to the
        true equinox of the date. */
  apparentSolarLongitude(julianCentury, meanLongitude) {
    const T = julianCentury;
    const L0 = meanLongitude;
    const longitude = L0 + Astronomical.solarEquationOfTheCenter(T, Astronomical.meanSolarAnomaly(T));
    const Omega = 125.04 - 1934.136 * T;
    const Lambda = longitude - 569e-5 - 478e-5 * Math.sin(degreesToRadians(Omega));
    return unwindAngle(Lambda);
  },
  /* The mean obliquity of the ecliptic, formula
        adopted by the International Astronomical Union.
        Represented in degrees. */
  meanObliquityOfTheEcliptic(julianCentury) {
    const T = julianCentury;
    const term1 = 23.439291;
    const term2 = 0.013004167 * T;
    const term3 = 1639e-10 * Math.pow(T, 2);
    const term4 = 5036e-10 * Math.pow(T, 3);
    return term1 - term2 - term3 + term4;
  },
  /* The mean obliquity of the ecliptic, corrected for
        calculating the apparent position of the sun, in degrees. */
  apparentObliquityOfTheEcliptic(julianCentury, meanObliquityOfTheEcliptic) {
    const T = julianCentury;
    const Epsilon0 = meanObliquityOfTheEcliptic;
    const O = 125.04 - 1934.136 * T;
    return Epsilon0 + 256e-5 * Math.cos(degreesToRadians(O));
  },
  /* Mean sidereal time, the hour angle of the vernal equinox, in degrees. */
  meanSiderealTime(julianCentury) {
    const T = julianCentury;
    const JD = T * 36525 + 2451545;
    const term1 = 280.46061837;
    const term2 = 360.98564736629 * (JD - 2451545);
    const term3 = 387933e-9 * Math.pow(T, 2);
    const term4 = Math.pow(T, 3) / 3871e4;
    const Theta = term1 + term2 + term3 - term4;
    return unwindAngle(Theta);
  },
  nutationInLongitude(julianCentury, solarLongitude, lunarLongitude, ascendingNode) {
    const L0 = solarLongitude;
    const Lp = lunarLongitude;
    const Omega = ascendingNode;
    const term1 = -17.2 / 3600 * Math.sin(degreesToRadians(Omega));
    const term2 = 1.32 / 3600 * Math.sin(2 * degreesToRadians(L0));
    const term3 = 0.23 / 3600 * Math.sin(2 * degreesToRadians(Lp));
    const term4 = 0.21 / 3600 * Math.sin(2 * degreesToRadians(Omega));
    return term1 - term2 - term3 + term4;
  },
  nutationInObliquity(julianCentury, solarLongitude, lunarLongitude, ascendingNode) {
    const L0 = solarLongitude;
    const Lp = lunarLongitude;
    const Omega = ascendingNode;
    const term1 = 9.2 / 3600 * Math.cos(degreesToRadians(Omega));
    const term2 = 0.57 / 3600 * Math.cos(2 * degreesToRadians(L0));
    const term3 = 0.1 / 3600 * Math.cos(2 * degreesToRadians(Lp));
    const term4 = 0.09 / 3600 * Math.cos(2 * degreesToRadians(Omega));
    return term1 + term2 + term3 - term4;
  },
  altitudeOfCelestialBody(observerLatitude, declination, localHourAngle) {
    const Phi = observerLatitude;
    const delta = declination;
    const H = localHourAngle;
    const term1 = Math.sin(degreesToRadians(Phi)) * Math.sin(degreesToRadians(delta));
    const term2 = Math.cos(degreesToRadians(Phi)) * Math.cos(degreesToRadians(delta)) * Math.cos(degreesToRadians(H));
    return radiansToDegrees(Math.asin(term1 + term2));
  },
  approximateTransit(longitude, siderealTime, rightAscension) {
    const L = longitude;
    const Theta0 = siderealTime;
    const a2 = rightAscension;
    const Lw = L * -1;
    const m0 = normalizeToScale((a2 + Lw - Theta0) / 360, 1);
    const expectedTransit = normalizeToScale((12 - L / 15) / 24, 1);
    if (m0 - expectedTransit > 0.5) {
      return m0 - 1;
    } else if (expectedTransit - m0 > 0.5) {
      return m0 + 1;
    } else {
      return m0;
    }
  },
  /* The time at which the sun is at its highest point in the sky (in universal time) */
  correctedTransit(approximateTransit, longitude, siderealTime, rightAscension, previousRightAscension, nextRightAscension) {
    const m0 = approximateTransit;
    const L = longitude;
    const Theta0 = siderealTime;
    const a2 = rightAscension;
    const a1 = previousRightAscension;
    const a3 = nextRightAscension;
    const Lw = L * -1;
    const Theta = unwindAngle(Theta0 + 360.985647 * m0);
    const a = unwindAngle(Astronomical.interpolateAngles(a2, a1, a3, m0));
    const H = quadrantShiftAngle(Theta - Lw - a);
    const dm = H / -360;
    return (m0 + dm) * 24;
  },
  correctedHourAngle(approximateTransit, angle, coordinates, afterTransit, siderealTime, rightAscension, previousRightAscension, nextRightAscension, declination, previousDeclination, nextDeclination) {
    const m0 = approximateTransit;
    const h0 = angle;
    const Theta0 = siderealTime;
    const a2 = rightAscension;
    const a1 = previousRightAscension;
    const a3 = nextRightAscension;
    const d2 = declination;
    const d1 = previousDeclination;
    const d3 = nextDeclination;
    const Lw = coordinates.longitude * -1;
    const term1 = Math.sin(degreesToRadians(h0)) - Math.sin(degreesToRadians(coordinates.latitude)) * Math.sin(degreesToRadians(d2));
    const term2 = Math.cos(degreesToRadians(coordinates.latitude)) * Math.cos(degreesToRadians(d2));
    const H0 = radiansToDegrees(Math.acos(term1 / term2));
    const m = afterTransit ? m0 + H0 / 360 : m0 - H0 / 360;
    const Theta = unwindAngle(Theta0 + 360.985647 * m);
    const a = unwindAngle(Astronomical.interpolateAngles(a2, a1, a3, m));
    const delta = Astronomical.interpolate(d2, d1, d3, m);
    const H = Theta - Lw - a;
    const h = Astronomical.altitudeOfCelestialBody(coordinates.latitude, delta, H);
    const term3 = h - h0;
    const term4 = 360 * Math.cos(degreesToRadians(delta)) * Math.cos(degreesToRadians(coordinates.latitude)) * Math.sin(degreesToRadians(H));
    const dm = term3 / term4;
    return (m + dm) * 24;
  },
  /* Interpolation of a value given equidistant
        previous and next values and a factor
        equal to the fraction of the interpolated
        point's time over the time between values. */
  interpolate(y2, y1, y3, n) {
    const a = y2 - y1;
    const b = y3 - y2;
    const c = b - a;
    return y2 + n / 2 * (a + b + n * c);
  },
  /* Interpolation of three angles, accounting for
        angle unwinding. */
  interpolateAngles(y2, y1, y3, n) {
    const a = unwindAngle(y2 - y1);
    const b = unwindAngle(y3 - y2);
    const c = b - a;
    return y2 + n / 2 * (a + b + n * c);
  },
  /* The Julian Day for the given Gregorian date components. */
  julianDay(year, month, day, hours = 0) {
    const trunc = Math.trunc;
    const Y = trunc(month > 2 ? year : year - 1);
    const M = trunc(month > 2 ? month : month + 12);
    const D = day + hours / 24;
    const A = trunc(Y / 100);
    const B = trunc(2 - A + trunc(A / 4));
    const i0 = trunc(365.25 * (Y + 4716));
    const i1 = trunc(30.6001 * (M + 1));
    return i0 + i1 + D + B - 1524.5;
  },
  /* Julian century from the epoch. */
  julianCentury(julianDay) {
    return (julianDay - 2451545) / 36525;
  },
  seasonAdjustedMorningTwilight(latitude, dayOfYear2, year, sunrise) {
    const a = 75 + 28.65 / 55 * Math.abs(latitude);
    const b = 75 + 19.44 / 55 * Math.abs(latitude);
    const c = 75 + 32.74 / 55 * Math.abs(latitude);
    const d = 75 + 48.1 / 55 * Math.abs(latitude);
    const adjustment = (function() {
      const dyy = Astronomical.daysSinceSolstice(dayOfYear2, year, latitude);
      if (dyy < 91) {
        return a + (b - a) / 91 * dyy;
      } else if (dyy < 137) {
        return b + (c - b) / 46 * (dyy - 91);
      } else if (dyy < 183) {
        return c + (d - c) / 46 * (dyy - 137);
      } else if (dyy < 229) {
        return d + (c - d) / 46 * (dyy - 183);
      } else if (dyy < 275) {
        return c + (b - c) / 46 * (dyy - 229);
      } else {
        return b + (a - b) / 91 * (dyy - 275);
      }
    })();
    return dateByAddingSeconds(sunrise, Math.round(adjustment * -60));
  },
  seasonAdjustedEveningTwilight(latitude, dayOfYear2, year, sunset, shafaq) {
    let a, b, c, d;
    if (shafaq === Shafaq.Ahmer) {
      a = 62 + 17.4 / 55 * Math.abs(latitude);
      b = 62 - 7.16 / 55 * Math.abs(latitude);
      c = 62 + 5.12 / 55 * Math.abs(latitude);
      d = 62 + 19.44 / 55 * Math.abs(latitude);
    } else if (shafaq === Shafaq.Abyad) {
      a = 75 + 25.6 / 55 * Math.abs(latitude);
      b = 75 + 7.16 / 55 * Math.abs(latitude);
      c = 75 + 36.84 / 55 * Math.abs(latitude);
      d = 75 + 81.84 / 55 * Math.abs(latitude);
    } else {
      a = 75 + 25.6 / 55 * Math.abs(latitude);
      b = 75 + 2.05 / 55 * Math.abs(latitude);
      c = 75 - 9.21 / 55 * Math.abs(latitude);
      d = 75 + 6.14 / 55 * Math.abs(latitude);
    }
    const adjustment = (function() {
      const dyy = Astronomical.daysSinceSolstice(dayOfYear2, year, latitude);
      if (dyy < 91) {
        return a + (b - a) / 91 * dyy;
      } else if (dyy < 137) {
        return b + (c - b) / 46 * (dyy - 91);
      } else if (dyy < 183) {
        return c + (d - c) / 46 * (dyy - 137);
      } else if (dyy < 229) {
        return d + (c - d) / 46 * (dyy - 183);
      } else if (dyy < 275) {
        return c + (b - c) / 46 * (dyy - 229);
      } else {
        return b + (a - b) / 91 * (dyy - 275);
      }
    })();
    return dateByAddingSeconds(sunset, Math.round(adjustment * 60));
  },
  daysSinceSolstice(dayOfYear2, year, latitude) {
    let daysSinceSolstice;
    const northernOffset = 10;
    const southernOffset = isLeapYear(year) ? 173 : 172;
    const daysInYear = isLeapYear(year) ? 366 : 365;
    if (latitude >= 0) {
      daysSinceSolstice = dayOfYear2 + northernOffset;
      if (daysSinceSolstice >= daysInYear) {
        daysSinceSolstice = daysSinceSolstice - daysInYear;
      }
    } else {
      daysSinceSolstice = dayOfYear2 - southernOffset;
      if (daysSinceSolstice < 0) {
        daysSinceSolstice = daysSinceSolstice + daysInYear;
      }
    }
    return daysSinceSolstice;
  }
};
var Astronomical_default = Astronomical;

// node_modules/adhan/lib/esm/SolarCoordinates.js
var SolarCoordinates = class {
  constructor(julianDay) {
    const T = Astronomical_default.julianCentury(julianDay);
    const L0 = Astronomical_default.meanSolarLongitude(T);
    const Lp = Astronomical_default.meanLunarLongitude(T);
    const Omega = Astronomical_default.ascendingLunarNodeLongitude(T);
    const Lambda = degreesToRadians(Astronomical_default.apparentSolarLongitude(T, L0));
    const Theta0 = Astronomical_default.meanSiderealTime(T);
    const dPsi = Astronomical_default.nutationInLongitude(T, L0, Lp, Omega);
    const dEpsilon = Astronomical_default.nutationInObliquity(T, L0, Lp, Omega);
    const Epsilon0 = Astronomical_default.meanObliquityOfTheEcliptic(T);
    const EpsilonApparent = degreesToRadians(Astronomical_default.apparentObliquityOfTheEcliptic(T, Epsilon0));
    this.declination = radiansToDegrees(Math.asin(Math.sin(EpsilonApparent) * Math.sin(Lambda)));
    this.rightAscension = unwindAngle(radiansToDegrees(Math.atan2(Math.cos(EpsilonApparent) * Math.sin(Lambda), Math.cos(Lambda))));
    this.apparentSiderealTime = Theta0 + dPsi * 3600 * Math.cos(degreesToRadians(Epsilon0 + dEpsilon)) / 3600;
  }
};

// node_modules/adhan/lib/esm/SolarTime.js
var SolarTime = class {
  constructor(date, coordinates) {
    const julianDay = Astronomical_default.julianDay(date.getFullYear(), date.getMonth() + 1, date.getDate(), 0);
    this.observer = coordinates;
    this.solar = new SolarCoordinates(julianDay);
    this.prevSolar = new SolarCoordinates(julianDay - 1);
    this.nextSolar = new SolarCoordinates(julianDay + 1);
    const m0 = Astronomical_default.approximateTransit(coordinates.longitude, this.solar.apparentSiderealTime, this.solar.rightAscension);
    const solarAltitude = -50 / 60;
    this.approxTransit = m0;
    this.transit = Astronomical_default.correctedTransit(m0, coordinates.longitude, this.solar.apparentSiderealTime, this.solar.rightAscension, this.prevSolar.rightAscension, this.nextSolar.rightAscension);
    this.sunrise = Astronomical_default.correctedHourAngle(m0, solarAltitude, coordinates, false, this.solar.apparentSiderealTime, this.solar.rightAscension, this.prevSolar.rightAscension, this.nextSolar.rightAscension, this.solar.declination, this.prevSolar.declination, this.nextSolar.declination);
    this.sunset = Astronomical_default.correctedHourAngle(m0, solarAltitude, coordinates, true, this.solar.apparentSiderealTime, this.solar.rightAscension, this.prevSolar.rightAscension, this.nextSolar.rightAscension, this.solar.declination, this.prevSolar.declination, this.nextSolar.declination);
  }
  hourAngle(angle, afterTransit) {
    return Astronomical_default.correctedHourAngle(this.approxTransit, angle, this.observer, afterTransit, this.solar.apparentSiderealTime, this.solar.rightAscension, this.prevSolar.rightAscension, this.nextSolar.rightAscension, this.solar.declination, this.prevSolar.declination, this.nextSolar.declination);
  }
  afternoon(shadowLength2) {
    const tangent = Math.abs(this.observer.latitude - this.solar.declination);
    const inverse = shadowLength2 + Math.tan(degreesToRadians(tangent));
    const angle = radiansToDegrees(Math.atan(1 / inverse));
    return this.hourAngle(angle, true);
  }
};

// node_modules/adhan/lib/esm/PolarCircleResolution.js
var PolarCircleResolution = {
  AqrabBalad: "AqrabBalad",
  AqrabYaum: "AqrabYaum",
  Unresolved: "Unresolved"
};
var LATITUDE_VARIATION_STEP = 0.5;
var UNSAFE_LATITUDE = 65;
var isValidSolarTime = (solarTime) => !isNaN(solarTime.sunrise) && !isNaN(solarTime.sunset);
var aqrabYaumResolver = (coordinates, date, daysAdded = 1, direction = 1) => {
  if (daysAdded > Math.ceil(365 / 2)) {
    return null;
  }
  const testDate = new Date(date.getTime());
  testDate.setDate(testDate.getDate() + direction * daysAdded);
  const tomorrow = dateByAddingDays(testDate, 1);
  const solarTime = new SolarTime(testDate, coordinates);
  const tomorrowSolarTime = new SolarTime(tomorrow, coordinates);
  if (!isValidSolarTime(solarTime) || !isValidSolarTime(tomorrowSolarTime)) {
    return aqrabYaumResolver(coordinates, date, daysAdded + (direction > 0 ? 0 : 1), -direction);
  }
  return {
    date,
    tomorrow,
    coordinates,
    solarTime,
    tomorrowSolarTime
  };
};
var aqrabBaladResolver = (coordinates, date, latitude) => {
  const solarTime = new SolarTime(date, {
    ...coordinates,
    latitude
  });
  const tomorrow = dateByAddingDays(date, 1);
  const tomorrowSolarTime = new SolarTime(tomorrow, {
    ...coordinates,
    latitude
  });
  if (!isValidSolarTime(solarTime) || !isValidSolarTime(tomorrowSolarTime)) {
    return Math.abs(latitude) >= UNSAFE_LATITUDE ? aqrabBaladResolver(coordinates, date, latitude - Math.sign(latitude) * LATITUDE_VARIATION_STEP) : null;
  }
  return {
    date,
    tomorrow,
    coordinates: new Coordinates(latitude, coordinates.longitude),
    solarTime,
    tomorrowSolarTime
  };
};
var polarCircleResolvedValues = (resolver, date, coordinates) => {
  const defaultReturn = {
    date,
    tomorrow: dateByAddingDays(date, 1),
    coordinates,
    solarTime: new SolarTime(date, coordinates),
    tomorrowSolarTime: new SolarTime(dateByAddingDays(date, 1), coordinates)
  };
  switch (resolver) {
    case PolarCircleResolution.AqrabYaum: {
      return aqrabYaumResolver(coordinates, date) || defaultReturn;
    }
    case PolarCircleResolution.AqrabBalad: {
      const {
        latitude
      } = coordinates;
      return aqrabBaladResolver(coordinates, date, latitude - Math.sign(latitude) * LATITUDE_VARIATION_STEP) || defaultReturn;
    }
    default: {
      return defaultReturn;
    }
  }
};

// node_modules/adhan/lib/esm/CalculationParameters.js
var CalculationParameters = class {
  // Madhab to determine how Asr is calculated.
  madhab = Madhab.Shafi;
  // Rule to determine the earliest time for Fajr and latest time for Isha
  // needed for high latitude locations where Fajr and Isha may not truly exist
  // or may present a hardship unless bound to a reasonable time.
  highLatitudeRule = HighLatitudeRule_default.MiddleOfTheNight;
  // Manual adjustments (in minutes) to be added to each prayer time.
  adjustments = {
    fajr: 0,
    sunrise: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0
  };
  // Adjustments set by a calculation method. This value should not be manually modified.
  methodAdjustments = {
    fajr: 0,
    sunrise: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0
  };
  // Rule to determine how to resolve prayer times inside the Polar Circle
  // where daylight or night may persist for more than 24 hours depending
  // on the season
  polarCircleResolution = PolarCircleResolution.Unresolved;
  // How seconds are rounded when calculating prayer times
  rounding = Rounding.Nearest;
  // Used by the MoonsightingCommittee method to determine how to calculate Isha
  shafaq = Shafaq.General;
  constructor(method, fajrAngle = 0, ishaAngle = 0, ishaInterval = 0, maghribAngle = 0) {
    this.method = method;
    this.fajrAngle = fajrAngle;
    this.ishaAngle = ishaAngle;
    this.ishaInterval = ishaInterval;
    this.maghribAngle = maghribAngle;
    if (this.method === null) {
      this.method = "Other";
    }
  }
  nightPortions() {
    switch (this.highLatitudeRule) {
      case HighLatitudeRule_default.MiddleOfTheNight:
        return {
          fajr: 1 / 2,
          isha: 1 / 2
        };
      case HighLatitudeRule_default.SeventhOfTheNight:
        return {
          fajr: 1 / 7,
          isha: 1 / 7
        };
      case HighLatitudeRule_default.TwilightAngle:
        return {
          fajr: this.fajrAngle / 60,
          isha: this.ishaAngle / 60
        };
      default:
        throw `Invalid high latitude rule found when attempting to compute night portions: ${this.highLatitudeRule}`;
    }
  }
};

// node_modules/adhan/lib/esm/CalculationMethod.js
var CalculationMethod = {
  // Muslim World League
  MuslimWorldLeague() {
    const params = new CalculationParameters("MuslimWorldLeague", 18, 17);
    params.methodAdjustments.dhuhr = 1;
    return params;
  },
  // Egyptian General Authority of Survey
  Egyptian() {
    const params = new CalculationParameters("Egyptian", 19.5, 17.5);
    params.methodAdjustments.dhuhr = 1;
    return params;
  },
  // University of Islamic Sciences, Karachi
  Karachi() {
    const params = new CalculationParameters("Karachi", 18, 18);
    params.methodAdjustments.dhuhr = 1;
    return params;
  },
  // Umm al-Qura University, Makkah
  UmmAlQura() {
    return new CalculationParameters("UmmAlQura", 18.5, 0, 90);
  },
  // Dubai
  Dubai() {
    const params = new CalculationParameters("Dubai", 18.2, 18.2);
    params.methodAdjustments = {
      ...params.methodAdjustments,
      sunrise: -3,
      dhuhr: 3,
      asr: 3,
      maghrib: 3
    };
    return params;
  },
  // Moonsighting Committee
  MoonsightingCommittee() {
    const params = new CalculationParameters("MoonsightingCommittee", 18, 18);
    params.methodAdjustments = {
      ...params.methodAdjustments,
      dhuhr: 5,
      maghrib: 3
    };
    return params;
  },
  // ISNA
  NorthAmerica() {
    const params = new CalculationParameters("NorthAmerica", 15, 15);
    params.methodAdjustments.dhuhr = 1;
    return params;
  },
  // Kuwait
  Kuwait() {
    return new CalculationParameters("Kuwait", 18, 17.5);
  },
  // Qatar
  Qatar() {
    return new CalculationParameters("Qatar", 18, 0, 90);
  },
  // Singapore
  Singapore() {
    const params = new CalculationParameters("Singapore", 20, 18);
    params.methodAdjustments.dhuhr = 1;
    params.rounding = Rounding.Up;
    return params;
  },
  // Institute of Geophysics, University of Tehran
  Tehran() {
    const params = new CalculationParameters("Tehran", 17.7, 14, 0, 4.5);
    return params;
  },
  // Dianet
  Turkey() {
    const params = new CalculationParameters("Turkey", 18, 17);
    params.methodAdjustments = {
      ...params.methodAdjustments,
      sunrise: -7,
      dhuhr: 5,
      asr: 4,
      maghrib: 7
    };
    return params;
  },
  // Other
  Other() {
    return new CalculationParameters("Other", 0, 0);
  }
};
var CalculationMethod_default = CalculationMethod;

// node_modules/adhan/lib/esm/Prayer.js
var Prayer = {
  Fajr: "fajr",
  Sunrise: "sunrise",
  Dhuhr: "dhuhr",
  Asr: "asr",
  Maghrib: "maghrib",
  Isha: "isha",
  None: "none"
};
var Prayer_default = Prayer;

// node_modules/adhan/lib/esm/TimeComponents.js
var TimeComponents = class {
  constructor(num) {
    this.hours = Math.floor(num);
    this.minutes = Math.floor((num - this.hours) * 60);
    this.seconds = Math.floor((num - (this.hours + this.minutes / 60)) * 60 * 60);
    return this;
  }
  utcDate(year, month, date) {
    return new Date(Date.UTC(year, month, date, this.hours, this.minutes, this.seconds));
  }
};

// node_modules/adhan/lib/esm/PrayerTimes.js
var HIGH_LATITUDE_THRESHOLD = 55;
var PrayerTimes = class {
  constructor(coordinates, date, calculationParameters) {
    this.coordinates = coordinates;
    this.date = date;
    this.calculationParameters = calculationParameters;
    let solarTime = new SolarTime(date, coordinates);
    let fajrTime;
    let sunriseTime;
    let dhuhrTime;
    let asrTime;
    let sunsetTime;
    let maghribTime;
    let ishaTime;
    let nightFraction;
    dhuhrTime = new TimeComponents(solarTime.transit).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
    sunriseTime = new TimeComponents(solarTime.sunrise).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
    sunsetTime = new TimeComponents(solarTime.sunset).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
    const tomorrow = dateByAddingDays(date, 1);
    let tomorrowSolarTime = new SolarTime(tomorrow, coordinates);
    const polarCircleResolver = calculationParameters.polarCircleResolution;
    if ((!isValidDate(sunriseTime) || !isValidDate(sunsetTime) || isNaN(tomorrowSolarTime.sunrise)) && polarCircleResolver !== PolarCircleResolution.Unresolved) {
      const resolved = polarCircleResolvedValues(polarCircleResolver, date, coordinates);
      solarTime = resolved.solarTime;
      tomorrowSolarTime = resolved.tomorrowSolarTime;
      const dateComponents = [date.getFullYear(), date.getMonth(), date.getDate()];
      dhuhrTime = new TimeComponents(solarTime.transit).utcDate(...dateComponents);
      sunriseTime = new TimeComponents(solarTime.sunrise).utcDate(...dateComponents);
      sunsetTime = new TimeComponents(solarTime.sunset).utcDate(...dateComponents);
    }
    asrTime = new TimeComponents(solarTime.afternoon(shadowLength(calculationParameters.madhab))).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
    const tomorrowSunrise = new TimeComponents(tomorrowSolarTime.sunrise).utcDate(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());
    const night = (Number(tomorrowSunrise) - Number(sunsetTime)) / 1e3;
    fajrTime = new TimeComponents(solarTime.hourAngle(-1 * calculationParameters.fajrAngle, false)).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
    if (calculationParameters.method === "MoonsightingCommittee" && coordinates.latitude >= HIGH_LATITUDE_THRESHOLD) {
      nightFraction = night / 7;
      fajrTime = dateByAddingSeconds(sunriseTime, -nightFraction);
    }
    const safeFajr = (function() {
      if (calculationParameters.method === "MoonsightingCommittee") {
        return Astronomical_default.seasonAdjustedMorningTwilight(coordinates.latitude, dayOfYear(date), date.getFullYear(), sunriseTime);
      } else {
        const portion = calculationParameters.nightPortions().fajr;
        nightFraction = portion * night;
        return dateByAddingSeconds(sunriseTime, -nightFraction);
      }
    })();
    if (isNaN(fajrTime.getTime()) || safeFajr > fajrTime) {
      fajrTime = safeFajr;
    }
    if (calculationParameters.ishaInterval > 0) {
      ishaTime = dateByAddingMinutes(sunsetTime, calculationParameters.ishaInterval);
    } else {
      ishaTime = new TimeComponents(solarTime.hourAngle(-1 * calculationParameters.ishaAngle, true)).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
      if (calculationParameters.method === "MoonsightingCommittee" && coordinates.latitude >= HIGH_LATITUDE_THRESHOLD) {
        nightFraction = night / 7;
        ishaTime = dateByAddingSeconds(sunsetTime, nightFraction);
      }
      const safeIsha = (function() {
        if (calculationParameters.method === "MoonsightingCommittee") {
          return Astronomical_default.seasonAdjustedEveningTwilight(coordinates.latitude, dayOfYear(date), date.getFullYear(), sunsetTime, calculationParameters.shafaq);
        } else {
          const portion = calculationParameters.nightPortions().isha;
          nightFraction = portion * night;
          return dateByAddingSeconds(sunsetTime, nightFraction);
        }
      })();
      if (isNaN(ishaTime.getTime()) || safeIsha < ishaTime) {
        ishaTime = safeIsha;
      }
    }
    maghribTime = sunsetTime;
    if (calculationParameters.maghribAngle) {
      const angleBasedMaghrib = new TimeComponents(solarTime.hourAngle(-1 * calculationParameters.maghribAngle, true)).utcDate(date.getFullYear(), date.getMonth(), date.getDate());
      if (sunsetTime < angleBasedMaghrib && ishaTime > angleBasedMaghrib) {
        maghribTime = angleBasedMaghrib;
      }
    }
    const fajrAdjustment = (calculationParameters.adjustments.fajr || 0) + (calculationParameters.methodAdjustments.fajr || 0);
    const sunriseAdjustment = (calculationParameters.adjustments.sunrise || 0) + (calculationParameters.methodAdjustments.sunrise || 0);
    const dhuhrAdjustment = (calculationParameters.adjustments.dhuhr || 0) + (calculationParameters.methodAdjustments.dhuhr || 0);
    const asrAdjustment = (calculationParameters.adjustments.asr || 0) + (calculationParameters.methodAdjustments.asr || 0);
    const maghribAdjustment = (calculationParameters.adjustments.maghrib || 0) + (calculationParameters.methodAdjustments.maghrib || 0);
    const ishaAdjustment = (calculationParameters.adjustments.isha || 0) + (calculationParameters.methodAdjustments.isha || 0);
    this.fajr = roundedMinute(dateByAddingMinutes(fajrTime, fajrAdjustment), calculationParameters.rounding);
    this.sunrise = roundedMinute(dateByAddingMinutes(sunriseTime, sunriseAdjustment), calculationParameters.rounding);
    this.dhuhr = roundedMinute(dateByAddingMinutes(dhuhrTime, dhuhrAdjustment), calculationParameters.rounding);
    this.asr = roundedMinute(dateByAddingMinutes(asrTime, asrAdjustment), calculationParameters.rounding);
    this.sunset = roundedMinute(sunsetTime, calculationParameters.rounding);
    this.maghrib = roundedMinute(dateByAddingMinutes(maghribTime, maghribAdjustment), calculationParameters.rounding);
    this.isha = roundedMinute(dateByAddingMinutes(ishaTime, ishaAdjustment), calculationParameters.rounding);
  }
  timeForPrayer(prayer) {
    if (prayer === Prayer_default.Fajr) {
      return this.fajr;
    } else if (prayer === Prayer_default.Sunrise) {
      return this.sunrise;
    } else if (prayer === Prayer_default.Dhuhr) {
      return this.dhuhr;
    } else if (prayer === Prayer_default.Asr) {
      return this.asr;
    } else if (prayer === Prayer_default.Maghrib) {
      return this.maghrib;
    } else if (prayer === Prayer_default.Isha) {
      return this.isha;
    } else {
      return null;
    }
  }
  currentPrayer(date = /* @__PURE__ */ new Date()) {
    if (date >= this.isha) {
      return Prayer_default.Isha;
    } else if (date >= this.maghrib) {
      return Prayer_default.Maghrib;
    } else if (date >= this.asr) {
      return Prayer_default.Asr;
    } else if (date >= this.dhuhr) {
      return Prayer_default.Dhuhr;
    } else if (date >= this.sunrise) {
      return Prayer_default.Sunrise;
    } else if (date >= this.fajr) {
      return Prayer_default.Fajr;
    } else {
      return Prayer_default.None;
    }
  }
  nextPrayer(date = /* @__PURE__ */ new Date()) {
    if (date >= this.isha) {
      return Prayer_default.None;
    } else if (date >= this.maghrib) {
      return Prayer_default.Isha;
    } else if (date >= this.asr) {
      return Prayer_default.Maghrib;
    } else if (date >= this.dhuhr) {
      return Prayer_default.Asr;
    } else if (date >= this.sunrise) {
      return Prayer_default.Dhuhr;
    } else if (date >= this.fajr) {
      return Prayer_default.Sunrise;
    } else {
      return Prayer_default.Fajr;
    }
  }
};

// src/task-links.mjs
function normalizeId(value) {
  if (typeof value === "string") return value.trim();
  return typeof value === "number" && Number.isFinite(value) ? String(value) : "";
}
function storedLinks(task) {
  const extra = Array.isArray(task?.goalLinks) ? task.goalLinks : [];
  return [{ goalId: task?.goalId, milestoneId: task?.milestoneId }, ...extra];
}
function linksForTask(task) {
  const links = /* @__PURE__ */ new Map();
  for (const entry of storedLinks(task)) {
    const goalId = normalizeId(entry?.goalId);
    if (!goalId) continue;
    const milestoneId = normalizeId(entry.milestoneId);
    const key = JSON.stringify([goalId, milestoneId]);
    if (!links.has(key)) links.set(key, { goalId, milestoneId });
  }
  return [...links.values()];
}
function categoriesForTask(task) {
  const extra = Array.isArray(task?.categoryIds) ? task.categoryIds : [];
  return [...new Set([task?.categoryId, ...extra].map(normalizeId).filter(Boolean))];
}
function validTaskDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = /* @__PURE__ */ new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function taskGoalWindow(task, goalsMap) {
  const goals = /* @__PURE__ */ new Set();
  const milestones = /* @__PURE__ */ new Set();
  let invalid = storedLinks(task).some((entry) => normalizeId(entry?.milestoneId) && !normalizeId(entry?.goalId));
  for (const link of linksForTask(task)) {
    const goal = goalsMap.get(link.goalId);
    if (!goal) {
      invalid = true;
      continue;
    }
    goals.add(goal);
    if (!link.milestoneId) continue;
    const milestone = goal.milestones?.find((item) => normalizeId(item?.id) === link.milestoneId);
    if (milestone) milestones.add(milestone);
    else invalid = true;
  }
  const constraints = [...goals, ...milestones];
  return {
    start: constraints.map((item) => item.startDate).filter(validTaskDate).sort().at(-1),
    end: constraints.map((item) => item.due).filter(validTaskDate).sort()[0],
    goals: [...goals],
    milestones: [...milestones],
    invalid,
    rank: milestones.size ? 2 : goals.size ? 1 : 0
  };
}

// src/schedule.mjs
var dayMinutes = 1440;
var minuteMs = 6e4;
var dayMs = dayMinutes * minuteMs;
var horizonDays = 90;
var maxDays = 366;
var prayers = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
var prayerNames = { fajr: "صلاة الفجر", dhuhr: "صلاة الظهر", asr: "صلاة العصر", maghrib: "صلاة المغرب", isha: "صلاة العشاء" };
var prayerMethods = ["UmmAlQura", "MuslimWorldLeague", "Egyptian", "Karachi", "Dubai", "MoonsightingCommittee", "NorthAmerica", "Singapore", "Turkey", "Kuwait", "Qatar"];
var protectedKinds = /* @__PURE__ */ new Set(["prayer", "sleep", "family", "meal", "commute", "quran", "training", "habit", "muhasaba"]);
var routineKinds = /* @__PURE__ */ new Set(["quran", "training", "habit", "muhasaba"]);
var reserveKinds = /* @__PURE__ */ new Set(["family", "work", "study", "free", "other"]);
var formatters = /* @__PURE__ */ new Map();
var nightFractions = { nightStart: 0, quarter: 0.25, half: 0.5, lastThird: 2 / 3, thirdQuarter: 0.75, nightEnd: 1 };
var defaultMuhasaba = Object.freeze({ enabled: false, beforeFajr: 45, minutes: 10 });
var automaticMuhasaba = Object.freeze({ enabled: true, beforeFajr: 60, minutes: 60 });
var automaticPrayerMinutes = Object.freeze(Object.fromEntries(prayers.map((prayer) => [prayer, 45])));
var defaultSettings = Object.freeze({
  weekStart: 6,
  workDays: Object.freeze([0, 1, 2, 3, 4]),
  location: null,
  prayerMinutes: Object.freeze({ fajr: 20, dhuhr: 20, asr: 20, maghrib: 15, isha: 20 }),
  schedules: Object.freeze({ work: Object.freeze([]), rest: Object.freeze([]) }),
  overrides: Object.freeze({})
});
function numeric(value, fallback = 0) {
  if (value === "" || value == null || !Number.isFinite(Number(value))) return fallback;
  return Math.trunc(Number(value));
}
function bounded(value, lower, upper, fallback) {
  return Math.max(lower, Math.min(upper, numeric(value, fallback)));
}
function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = /* @__PURE__ */ new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
var startStamp = (day) => Date.parse(`${day}T00:00:00Z`);
var daysBetween = (first, second) => Math.round((startStamp(second) - startStamp(first)) / dayMs);
function shiftDate(day, amount) {
  return new Date(startStamp(day) + amount * dayMs).toISOString().slice(0, 10);
}
var weekday = (day) => new Date(startStamp(day)).getUTCDay();
function weekStartFor(date, first = defaultSettings.weekStart) {
  return shiftDate(date, -((weekday(date) - bounded(first, 0, 6, defaultSettings.weekStart) + 7) % 7));
}
function wallFormatter(zone) {
  const target = zone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  if (formatters.has(target)) return formatters.get(target);
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: target,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      numberingSystem: "latn",
      calendar: "gregory",
      hourCycle: "h23"
    });
    if (formatters.size >= 48) formatters.delete(formatters.keys().next().value);
    formatters.set(target, formatter);
    return formatter;
  } catch (error) {
    if (!(error instanceof RangeError) || target === "UTC") throw error;
    return wallFormatter("UTC");
  }
}
function wallParts(date, zone) {
  const parts = {};
  for (const { type, value } of wallFormatter(zone).formatToParts(date)) parts[type] = value;
  return { date: `${parts.year.padStart(4, "0")}-${parts.month}-${parts.day}`, minute: Number(parts.hour) * 60 + Number(parts.minute) };
}
function todayKey(date = /* @__PURE__ */ new Date(), zone) {
  return wallParts(date instanceof Date ? date : new Date(date), zone).date;
}
function calendarZone(settings) {
  return settings?.location?.timeZone || settings?.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;
}
function scheduleClock(settings, now, homeZone = calendarZone(settings)) {
  const date = now instanceof Date ? now : new Date(now);
  const home = wallParts(date, homeZone);
  const overrideZone = settings?.overrides?.[home.date]?.location?.timeZone;
  return overrideZone ? wallParts(date, overrideZone) : home;
}
function clockLabel(value) {
  const minutes = (numeric(value) % dayMinutes + dayMinutes) % dayMinutes;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
function timestampForMinute(day, minute, timeZone) {
  if (!validDate(day) || typeof minute !== "number" || !Number.isFinite(minute)) return null;
  const wall = startStamp(day) + Math.trunc(minute) * minuteMs;
  let estimate = wall;
  const tried = /* @__PURE__ */ new Set();
  for (let step = 0; step < 5 && !tried.has(estimate); step += 1) {
    tried.add(estimate);
    const actual = wallParts(new Date(estimate), timeZone);
    const delta = wall - (startStamp(actual.date) + actual.minute * minuteMs);
    if (delta === 0) return estimate;
    estimate += delta;
  }
  return null;
}
function prayerTimesForDay(day, location) {
  if (!validDate(day) || !location || location.latitude === "" || location.longitude === "" || location.latitude == null || location.longitude == null) return null;
  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  const method = prayerMethods.includes(location.method) ? location.method : "MuslimWorldLeague";
  const params = CalculationMethod_default[method]();
  params.madhab = location.madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  const keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  for (const key of keys) params.adjustments[key] += bounded(location.adjustments?.[key], -120, 120, 0);
  const [year, month, date] = day.split("-").map(Number);
  const input = new Date(2e3, 0, 1, 12);
  input.setFullYear(year, month - 1, date);
  const times = new PrayerTimes(new Coordinates(latitude, longitude), input, params);
  if (keys.some((key) => !Number.isFinite(times[key].getTime()))) return null;
  return Object.fromEntries(keys.map((key) => {
    const local = wallParts(times[key], location.timeZone);
    return [key, daysBetween(day, local.date) * dayMinutes + local.minute];
  }));
}
function clockMinute(value) {
  if (typeof value !== "string") return void 0;
  const match = /^(\d{1,2}):([0-5]\d)$/.exec(value);
  if (!match) return void 0;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour < 24 || hour === 24 && minute === 0 ? hour * 60 + minute : void 0;
}
function anchorMinute(anchor, times) {
  if (typeof anchor === "number") return anchor >= 0 && anchor <= dayMinutes ? Math.trunc(anchor) : void 0;
  if (typeof anchor === "string") return clockMinute(anchor);
  const value = times?.[anchor?.prayer];
  return Number.isFinite(value) ? value + bounded(anchor.offset, -720, 720, 0) : void 0;
}
function overnight(block) {
  if (block.overnight || block.kind === "sleep") return true;
  if (typeof block.start !== "object" && typeof block.end !== "object") return true;
  const index = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  return index.includes(block.start?.prayer) && index.includes(block.end?.prayer) && index.indexOf(block.start.prayer) >= 4 && index.indexOf(block.end.prayer) <= 1;
}
function appliesOn(block, day) {
  return (!validDate(block.startsOn) || day >= block.startsOn) && (!validDate(block.endsOn) || day <= block.endsOn) && (!Array.isArray(block.days) || block.days.includes(weekday(day))) && !block.omitDays?.includes(day);
}
function configuredPeriodsForDay(settings, day) {
  const override = settings.overrides?.[day];
  const workDays = Array.isArray(settings.workDays) ? settings.workDays : defaultSettings.workDays;
  const type = override?.type || (workDays.includes(weekday(day)) ? "work" : "rest");
  return (override?.blocks ?? settings.schedules?.[type] ?? []).filter((block) => block?.id != null && appliesOn(block, day));
}
function blockLevel({ kind, reserveWorkWindow, prayerPhase, parentLevel }) {
  if (parentLevel != null) return Math.max(0.25, parentLevel - 0.1);
  if (kind === "prayer") return 0;
  if (kind === "muhasaba") return 0.5;
  if (kind === "sleep") return 1;
  if (kind === "quran" && prayerPhase) return 1.5;
  if (routineKinds.has(kind)) return 3;
  if (kind === "work") return reserveWorkWindow ? 2 : 3.5;
  return protectedKinds.has(kind) ? 2 : 4;
}
function sortedDates(from, count) {
  return Array.from({ length: count }, (_, index) => shiftDate(from, index));
}
function subtract(interval, start, end) {
  if (start >= interval.end || end <= interval.start) return [interval];
  const pieces = [];
  if (interval.start < start) pieces.push({ ...interval, end: start });
  if (end < interval.end) pieces.push({ ...interval, start: end });
  return pieces;
}
function dayClockGap(date, zone) {
  const start = timestampForMinute(date, 0, zone);
  const end = timestampForMinute(date, dayMinutes, zone);
  if (start == null || end == null) return null;
  const skipped = dayMinutes - (end - start) / minuteMs;
  if (skipped <= 0) return null;
  let before = 0;
  let after = dayMinutes - skipped;
  while (after - before > 1) {
    const middle = before + after >>> 1;
    if (wallParts(new Date(start + middle * minuteMs), zone).minute === middle) before = middle;
    else after = middle;
  }
  return { start: after, end: after + skipped };
}
function calendarFor(state) {
  const config = state.settings ?? {};
  const baseZone = calendarZone(config);
  const rawByDay = /* @__PURE__ */ new Map();
  const prayerByDay = /* @__PURE__ */ new Map();
  function dayConfig(day) {
    const override = (config.overrides ?? {})[day] ?? {};
    const workDays = Array.isArray(config.workDays) ? config.workDays : defaultSettings.workDays;
    const type = override.type || (workDays.includes(weekday(day)) ? "work" : "rest");
    const location = override.location ?? config.location;
    return { override, location, type, zone: location?.timeZone || baseZone };
  }
  function prayersAt(day, location) {
    if (!prayerByDay.has(day)) prayerByDay.set(day, prayerTimesForDay(day, location ?? dayConfig(day).location));
    return prayerByDay.get(day);
  }
  function configuredAt(date) {
    return configuredPeriodsForDay(config, date);
  }
  function minuteFor(date, anchor, durations) {
    if (typeof anchor !== "object" || !anchor) return anchorMinute(anchor);
    const times = prayersAt(date);
    const fraction = Object.hasOwn(nightFractions, anchor.night) ? nightFractions[anchor.night] : null;
    if (fraction == null) {
      const minute = anchorMinute(anchor, times);
      return minute != null && anchor.edge === "end" && prayers.includes(anchor.prayer) ? minute + (durations ?? prayerDurations(date, dayConfig(date).override))[anchor.prayer] : minute;
    }
    const tomorrow = shiftDate(date, 1);
    const nextFajr = prayersAt(tomorrow)?.fajr;
    if (!Number.isFinite(times?.maghrib) || !Number.isFinite(nextFajr)) return void 0;
    const { zone } = dayConfig(date);
    const sunset = timestampForMinute(date, times.maghrib, zone);
    const dawn = timestampForMinute(tomorrow, nextFajr, dayConfig(tomorrow).zone);
    if (sunset == null || dawn == null || dawn <= sunset) return void 0;
    const local = wallParts(new Date(Math.round((sunset + (dawn - sunset) * fraction) / minuteMs) * minuteMs), zone);
    return daysBetween(date, local.date) * dayMinutes + local.minute + bounded(anchor.offset, -720, 720, 0);
  }
  function prayerDurations(date, override) {
    const values = config.automaticSchedule ? automaticPrayerMinutes : { ...defaultSettings.prayerMinutes, ...config.prayerMinutes, ...override.prayerMinutes };
    const times = prayersAt(date);
    const nextFajr = times && prayersAt(shiftDate(date, 1))?.fajr;
    return Object.fromEntries(prayers.map((key, index) => {
      const next = prayers[index + 1] ? times?.[prayers[index + 1]] : nextFajr + dayMinutes;
      const limit = Number.isFinite(next) && Number.isFinite(times?.[key]) ? Math.min(180, Math.max(1, next - times[key])) : 180;
      return [key, bounded(values[key], 1, limit, defaultSettings.prayerMinutes[key])];
    }));
  }
  function blockTimes(date, block, durations, resolveAnchor) {
    let startAnchor = block.weekdayAnchors?.[weekday(date)] ?? block.start;
    const prayer = startAnchor?.prayer;
    if (prayers.includes(prayer) && block.kind === "quran" && (block.prayerPhase === "after" || block.afterPrayer)) {
      startAnchor = { ...startAnchor, edge: "end", offset: block.prayerPhase === "after" ? bounded(startAnchor.offset, 0, 180, 0) : 0 };
    }
    if (prayers.includes(prayer) && block.kind === "habit" && block.afterPrayer) {
      startAnchor = { ...startAnchor, edge: "end" };
    }
    const primary = resolveAnchor(startAnchor);
    const floor = block.startFloor ? resolveAnchor(block.startFloor) : void 0;
    const start = block.startFloor ? Number.isFinite(primary) && Number.isFinite(floor) ? Math.max(primary, floor) : void 0 : primary;
    const duration = bounded(block.duration, 0, dayMinutes, 0);
    if (duration && start != null) return { start, end: start + duration, startAnchor };
    let end = resolveAnchor(block.end);
    if (block.end?.period == null && (block.endNextDay === true || start != null && end != null && end < start && overnight(block))) {
      const next = minuteFor(shiftDate(date, 1), block.end);
      end = next == null ? void 0 : next + dayMinutes;
    }
    return { start, end, startAnchor };
  }
  function periodTiming(date, configured, durations, routines) {
    const periods = new Map([...routines, ...configured].map((block) => [String(block.id), block]));
    const memo = /* @__PURE__ */ new Map();
    const visiting = /* @__PURE__ */ new Set();
    function timing(block) {
      if (memo.has(block)) return memo.get(block);
      if (visiting.has(block)) return { reason: "period-cycle" };
      visiting.add(block);
      let reason;
      const resolveAnchor = (anchor) => {
        if (anchor?.period == null) return minuteFor(date, anchor, durations);
        const reference = periods.get(String(anchor.period));
        const parent = reference ? timing(reference) : null;
        if (parent?.reason === "period-cycle") reason = "period-cycle";
        if (!parent || parent.reason || parent.start == null || parent.end == null || parent.end <= parent.start) {
          const absent = !parent || parent.reason === "linked-period-inactive";
          reason ??= absent && block.followPeriodDays ? "linked-period-inactive" : "linked-period-unavailable";
          return void 0;
        }
        const edge = anchor.edge === "end" ? parent.end : parent.start;
        return edge + bounded(anchor.offset, -720, 720, 0);
      };
      let boundaries;
      if (block.kind === "habit" && block.periodId != null) {
        const reference = periods.get(String(block.periodId));
        const parent = reference ? timing(reference) : null;
        const after = block.periodEdge === "end";
        const start2 = (after ? parent?.end : parent?.start) + bounded(block.periodOffset, 0, dayMinutes, 0);
        const end2 = start2 + bounded(block.duration, 0, dayMinutes, 0);
        if (parent?.reason === "period-cycle") reason = "period-cycle";
        else if (!parent || parent.reason || !(parent.end > parent.start) || !Number.isFinite(start2) || !after && end2 > parent.end) {
          reason = "linked-period-inactive";
        }
        boundaries = { start: start2, end: end2, startAnchor: parent?.startAnchor };
      } else boundaries = blockTimes(date, block, durations, resolveAnchor);
      visiting.delete(block);
      const { start, end } = boundaries;
      if (start < -dayMinutes || end > dayMinutes * 2 || end - start > dayMinutes) reason ??= "invalid-block";
      const result = reason ? { ...boundaries, reason } : boundaries;
      memo.set(block, result);
      return result;
    }
    return { periods, timing };
  }
  function withQiyam(configured, override, location) {
    const fixed = config.automaticSchedule;
    if (!location || !fixed && (override.skipRoutines || !config.muhasaba?.enabled)) return configured;
    const muhasaba = fixed ? automaticMuhasaba : config.muhasaba;
    const beforeFajr = bounded(muhasaba.beforeFajr, 5, 180, defaultMuhasaba.beforeFajr);
    const legacy = fixed && configured.find((period) => period.id === "android-qiyam");
    const id = legacy?.id ?? "muhasaba";
    const reflection = {
      id,
      title: "محاسبة القيام",
      kind: "muhasaba",
      start: { prayer: "fajr", offset: -beforeFajr },
      duration: bounded(muhasaba.minutes, 5, fixed ? beforeFajr : Math.min(30, beforeFajr), defaultMuhasaba.minutes)
    };
    return [reflection, ...configured.filter((period) => period.id !== id)];
  }
  function previewTimes(date, block) {
    const { override, location } = dayConfig(date);
    const configured = withQiyam(configuredAt(date), override, location).filter((entry) => String(entry.id) !== String(block.id));
    const routines = override.skipRoutines ? [] : (state.routineBlocks ?? []).filter((entry) => entry?.id != null && appliesOn(entry, date));
    return periodTiming(date, [...configured, block], void 0, routines).timing(block);
  }
  function originalBlocks(date) {
    if (rawByDay.has(date)) return rawByDay.get(date);
    const { override, location } = dayConfig(date);
    const times = prayersAt(date, location);
    const durations = prayerDurations(date, override);
    const configured = withQiyam(configuredAt(date), override, location);
    const routines = override.skipRoutines ? [] : (state.routineBlocks ?? []).filter((entry) => entry?.id != null && appliesOn(entry, date));
    const { timing: resolveTiming, periods } = periodTiming(date, configured, durations, routines);
    const meals = !override.skipRoutines && location ? state.worshipMealBlocks?.(date, durations) ?? [] : [];
    const seen = /* @__PURE__ */ new Set();
    const warnings = [];
    const raw = [];
    if (location && !times) warnings.push({ reason: "prayer-unavailable" });
    if (times) {
      for (const key of prayers) {
        const duration = durations[key];
        raw.push({
          id: `prayer:${key}`,
          title: prayerNames[key],
          kind: "prayer",
          start: times[key],
          end: times[key] + duration,
          prayer: key,
          startAnchor: { prayer: key },
          endAnchor: { prayer: key, offset: duration },
          anchorBasis: "prayer"
        });
      }
    }
    for (const block of [...configured, ...routines, ...meals]) {
      if (!block || block.id == null || seen.has(String(block.id)) || !appliesOn(block, date)) continue;
      seen.add(String(block.id));
      const kind = block.kind || "free";
      if (kind === "quran" && block.prayerPhase && !times) continue;
      const parent = kind === "habit" && block.periodId != null && block.periodEdge !== "end" ? periods.get(String(block.periodId)) : null;
      const timing = resolveTiming(block);
      const { start, end, startAnchor, reason } = timing;
      if (reason === "linked-period-inactive") continue;
      if (!reason && block.skipIfEmpty && start != null && end != null && end <= start) continue;
      if (reason || start == null || end == null || end <= start) {
        warnings.push({ reason: reason || (start == null || end == null ? "anchor-unavailable" : "invalid-block"), blockId: String(block.id), title: block.title });
        continue;
      }
      raw.push({
        id: String(block.id),
        title: block.title || block.label || "",
        kind,
        start,
        end,
        startAnchor,
        endAnchor: block.end,
        startFloor: block.startFloor,
        anchorBasis: typeof startAnchor === "object" ? "prayer" : "clock",
        ...block.alarm === false && { alarm: false },
        ...parent && { parentPeriodId: String(parent.id), parentLevel: blockLevel({ ...parent, kind: parent.kind ?? "free" }) },
        ...kind === "quran" && block.prayerPhase && { prayerPhase: block.prayerPhase },
        ...kind === "work" && block.reserveWorkWindow === true && { reserveWorkWindow: true },
        flexibleCue: kind === "quran" && state.settings?.flexibleTime === true && block.flexibleCue !== false,
        categoryIds: Array.isArray(block.categoryIds) ? block.categoryIds.map(String) : [],
        fallback: block.fallback === true && reserveKinds.has(kind)
      });
    }
    const source = { warnings, raw, times, durations };
    rawByDay.set(date, source);
    return source;
  }
  function buildDay(date) {
    const { override, type, zone } = dayConfig(date);
    const { warnings, times, durations } = originalBlocks(date);
    const gap = dayClockGap(date, zone);
    const clipped = [-1, 0, 1].flatMap((offset) => {
      const from = shiftDate(date, offset);
      return originalBlocks(from).raw.map((block) => ({
        ...block,
        anchorStart: block.start + offset * dayMinutes,
        start: Math.max(0, block.start + offset * dayMinutes),
        end: Math.min(dayMinutes, block.end + offset * dayMinutes),
        origin: from
      }));
    }).filter((block) => block.end > block.start);
    clipped.sort((a, b) => blockLevel(a) - blockLevel(b) || a.start - b.start || a.origin.localeCompare(b.origin));
    const blocks = [];
    const conflicts = [...warnings];
    const deferredCues = [];
    const displacedWork = [];
    const flexible = state.settings?.flexibleTime === true;
    for (const block of clipped) {
      let pieces = gap ? subtract(block, gap.start, gap.end) : [block];
      const protectedBlock = protectedKinds.has(block.kind);
      const blocked = [];
      for (const accepted of blocks) {
        if (protectedBlock || !accepted.protected) {
          for (const piece of pieces) {
            const start = Math.max(piece.start, accepted.start);
            const end = Math.min(piece.end, accepted.end);
            if (start < end && !(accepted.prayerPhase && block.kind === "family") && !nestedHabit(block, accepted)) {
              blocked.push({ id: accepted.id, title: accepted.title, start, end });
            }
          }
        }
        pieces = pieces.flatMap((piece) => subtract(piece, accepted.start, accepted.end));
      }
      if (blocked.length && block.flexibleCue) {
        deferredCues.push({ id: block.id, title: block.title, blocked, start: block.start, end: block.end, origin: block.origin });
      } else if (blocked.length) {
        conflicts.push({ reason: "overlap", blockId: block.id, title: block.title, blocked });
      }
      if (flexible && ["work", "study", "free"].includes(block.kind) && block.categoryIds.length && !block.reserveWorkWindow && !block.fallback) {
        const minutes = size(block) - pieces.reduce((sum, piece) => sum + size(piece), 0);
        if (minutes > 0) displacedWork.push({ block, minutes });
      }
      blocks.push(...pieces.map((piece) => ({ ...piece, day: date, protected: protectedBlock })));
    }
    if (flexible && !override.closed) {
      const wake = blocks.some((block) => block.kind === "sleep" && block.start === 0) ? 0 : times?.sunrise;
      const stop = blocks.some((block) => block.kind === "sleep" && block.end === dayMinutes) ? dayMinutes : times?.isha;
      if (Number.isFinite(wake) && Number.isFinite(stop) && stop > wake) {
        let gaps = [{ start: wake, end: stop }];
        for (const block of gap ? [...blocks, gap] : blocks) gaps = gaps.flatMap((piece) => subtract(piece, block.start, block.end));
        for (const { block, minutes } of displacedWork) {
          let remaining = minutes;
          for (const free of gaps) {
            if (!remaining) break;
            const start = Math.max(free.start, block.end);
            if (start >= free.end) continue;
            const end = Math.min(free.end, start + remaining);
            blocks.push({
              ...block,
              id: `shifted:${block.id}`,
              day: date,
              start,
              end,
              anchorStart: start,
              startAnchor: clockLabel(start),
              endAnchor: clockLabel(end),
              anchorBasis: "clock",
              protected: false
            });
            remaining -= end - start;
            gaps = gaps.flatMap((piece) => subtract(piece, start, end));
          }
        }
        for (const { start, end } of gaps) if (end - start >= 5) blocks.push({
          id: `open:${date}:${start}`,
          day: date,
          start,
          end,
          title: "وقت متاح",
          kind: "free",
          general: true,
          anchorBasis: "clock",
          anchorStart: start,
          protected: false
        });
      }
    }
    blocks.sort((a, b) => a.start - b.start);
    const unrestricted = (state.categories ?? []).filter((category) => category.generalAccess && !category.linkedOnly).map((category) => String(category.id));
    const supportsGeneral = (block) => !block.protected && ["work", "study", "free"].includes(block.kind) && unrestricted.length;
    const open = blocks.filter((block) => !override.closed && (block.fallback || block.general || (!block.protected || block.kind === "family") && (block.categoryIds?.length || flexible && block.kind === "free" || supportsGeneral(block)))).map(({ day, start, end, id: blockId, title, kind, categoryIds, fallback, general, anchorStart, anchorBasis }) => ({
      day,
      start,
      end,
      blockId,
      title,
      kind,
      categoryIds: general || flexible && kind === "free" && !categoryIds?.length && !fallback ? (state.categories ?? []).filter((category) => category.linkedOnly !== true).map((category) => String(category.id)) : !fallback && ["work", "study", "free"].includes(kind) && !categoryIds?.length ? unrestricted : categoryIds ?? [],
      fallback: Boolean(fallback),
      general: Boolean(general || flexible && kind === "free" && !categoryIds?.length && !fallback),
      anchorStart,
      anchorBasis
    }));
    return {
      date,
      weekday: weekday(date),
      type,
      timeZone: zone,
      flexible,
      closed: Boolean(override.closed),
      skipRoutines: Boolean(override.skipRoutines),
      blocks,
      bookings: [],
      free: [],
      prayers: times,
      prayerMinutes: durations,
      warnings: conflicts,
      deferredCues,
      gap,
      open
    };
  }
  return { baseZone, buildDay, previewTimes, originalBlocks };
}
function nestedHabit(block, other) {
  return block.origin === other.origin && (block.parentPeriodId === other.id || other.parentPeriodId === block.id);
}
var protectedWorshipBlock = (block) => block?.kind === "prayer" || block?.kind === "muhasaba" || block?.prayer != null;
var hasPeriodReservation = (slot) => Boolean(slot?.period || slot?.periods != null);
function reservedPeriods(slot) {
  if (slot?.periods != null) return Array.isArray(slot.periods) && !slot.period ? slot.periods : [];
  return slot?.period ? [{ ...slot.period, start: slot.start }] : [];
}
function validWholePeriods(task, slot) {
  if (!validDate(slot.day)) return [];
  const periods = reservedPeriods(slot);
  if (!periods.length || periods.some((part) => part?.blockId == null || !Number.isInteger(part.start) || !Number.isInteger(part.end) || part.start < 0 || part.end > dayMinutes || part.end <= part.start || part.partial != null && typeof part.partial !== "boolean")) return [];
  const ordered = periods.slice().sort((a, b) => a.start - b.start);
  return slot.start === ordered[0].start && !ordered.some((part, index) => index && part.start < ordered[index - 1].end) && ordered.reduce((minutes, part) => minutes + size(part), 0) === task.minutes ? ordered : [];
}
function matchesWholePeriod(block, { blockId, start, end }) {
  return String(block.id ?? block.blockId) === String(blockId) && block.start === start && block.end === end;
}
function matchesReservedPeriod(block, period) {
  if (!period.partial) return matchesWholePeriod(block, period);
  return String(block.id ?? block.blockId) === String(period.blockId) && block.start <= period.start && period.end <= block.end;
}
function remainingWholePeriods(chosen, doneMinutes) {
  let credited = Math.max(0, numeric(doneMinutes));
  return chosen.flatMap((period) => {
    const start = Math.min(period.end, period.start + credited);
    credited -= start - period.start;
    return start < period.end ? [{ period, start }] : [];
  });
}
function activeDuration(task) {
  if (task.completed) return 0;
  const minutes = bounded(task.minutes, 0, dayMinutes * 60, 0);
  return minutes - bounded(task.doneMinutes, 0, minutes, 0);
}
function nowPriority(task) {
  return task.priority === 0 || task.priority === "0";
}
function validNowPriority(task) {
  return nowPriority(task) && validDate(task.priorityDay) && !task.repeat && !task.habit && !task.urgentSlot;
}
function currentNowPriority(task, today) {
  return task.priorityDay === today && validNowPriority(task);
}
function urgentReservation(task) {
  if (nowPriority(task)) return void 0;
  if (hasPeriodReservation(task.urgentSlot) && (task.urgentSlot.allDay || task.urgentSlot.overflow || task.repeat || task.habit)) return void 0;
  if (task.urgentSlot?.overflow) return task.contiguous && !task.repeat?.days?.length ? task.urgentSlot : void 0;
  if (task.urgentSlot?.allDay && task.repeat?.days?.length) return void 0;
  return [1, 3].includes(Number(task.priority)) ? task.urgentSlot : void 0;
}
function taskPriority(task) {
  return nowPriority(task) ? 0 : bounded(task.priority, 1, 4, 3);
}
function datePriorityBoost(task) {
  if (![1, 2].includes(Number(task.priority)) || task.calendarSlot || urgentReservation(task) || !validDate(task.earliest)) return 0;
  if (!validDate(task.due)) return 1;
  return task.earliest <= task.due ? 2 : 0;
}
function firstCategoryStart(categories) {
  return categories.length && categories.every((category) => validDate(category.startDate)) ? categories.map((category) => category.startDate).sort()[0] : void 0;
}
function taskDates(task, window, categories, today) {
  const urgent = urgentReservation(task);
  const priorityDay = nowPriority(task) && validDate(task.priorityDay) ? task.priorityDay : void 0;
  const chosenDay = task.occurrenceDay ?? task.calendarSlot?.day ?? task.fixedDay;
  const notBefore = [task.earliest, !urgent && firstCategoryStart(categories), window.start].filter(validDate).sort().at(-1);
  const starts = [today, notBefore, urgent ? urgent.day : chosenDay, priorityDay].filter(validDate);
  const deadlines = [task.due, !urgent && chosenDay, (urgent?.allDay || hasPeriodReservation(urgent)) && urgent.day, window.end, priorityDay].filter(validDate);
  return { earliest: starts.sort().at(-1), due: deadlines.sort()[0], notBefore };
}
function seriesEntries(tasks, planningDates, categories, goals) {
  const entries = /* @__PURE__ */ new Map();
  const series = /* @__PURE__ */ new Map();
  for (const [id, task] of tasks) {
    const days = task.repeat?.days;
    if (nowPriority(task) || !Array.isArray(days) || !days.some((day) => Number.isInteger(day) && day >= 0 && day <= 6)) {
      entries.set(id, task);
      continue;
    }
    const window = taskGoalWindow(task, goals);
    const allowed = categoriesForTask(task).map((id2) => categories.get(id2)).filter(Boolean);
    const starts = [
      task.repeat.from,
      task.earliest,
      task.calendarSlot?.day,
      task.fixedDay,
      firstCategoryStart(allowed),
      window.start
    ].filter(validDate);
    const ends = [task.repeat.until, task.due, window.end].filter(validDate);
    const from = starts.sort().at(-1);
    const until = ends.sort()[0];
    const occurrences = /* @__PURE__ */ new Map();
    const skipped = new Set(task.skippedOccurrences ?? []);
    series.set(id, { occurrences, from, until, days });
    for (const day of planningDates) {
      if (from && day < from || until && day > until || skipped.has(day) || !days.includes(weekday(day))) continue;
      const key = `${id}\0${day}`;
      const progress = task.occurrenceProgress?.[day];
      entries.set(key, {
        ...task,
        id: key,
        seriesId: task.id,
        occurrenceDay: day,
        minutes: progress?.estimateMinutes ?? task.minutes,
        doneMinutes: progress?.doneMinutes ?? 0,
        urgentSlot: task.urgentSlot?.day === day ? task.urgentSlot : void 0,
        completed: Boolean(task.completed),
        approvedSlot: task.approvedSlot?.day === day ? task.approvedSlot : void 0
      });
      occurrences.set(day, key);
    }
  }
  return { entries, series };
}
function availableSlots(days, earliest, due, lowerBound, category, fallback = false) {
  const candidates = [];
  for (const date of days) {
    if (date.date < earliest || due && date.date > due || lowerBound && date.date < lowerBound.day) continue;
    if (validDate(category.startDate) && date.date < category.startDate) continue;
    if (!fallback && (!date.flexible || category.daysOnly) && Array.isArray(category.days) && !category.days.includes(date.weekday)) continue;
    for (const slot of date.open) {
      if (fallback !== slot.fallback || !fallback && !slot.categoryIds.includes(String(category.id)) || fallback && slot.categoryIds.length && !slot.categoryIds.includes(String(category.id))) continue;
      const start = date.date === lowerBound?.day ? Math.max(slot.start, lowerBound.end) : slot.start;
      if (slot.end > start) candidates.push({ ...slot, start });
    }
  }
  return candidates.sort((a, b) => a.day.localeCompare(b.day) || Number(a.general) - Number(b.general) || a.start - b.start);
}
function size(slot) {
  return slot.end - slot.start;
}
function booking(slot, amount) {
  return { ...slot, end: slot.start + amount };
}
function findRemainder(capacities, low, high, minPart) {
  const sorted = capacities.filter((length) => length >= minPart).sort((a, b) => b - a);
  let total = 0;
  let best = Infinity;
  for (let index = 0; index < sorted.length && (index + 1) * minPart <= high; index += 1) {
    total += sorted[index];
    const candidate = Math.max(low, (index + 1) * minPart);
    if (candidate <= Math.min(total, high)) best = Math.min(best, candidate);
    if (best === low) break;
  }
  return best;
}
function pickParts(slots, minutes, split, minPart) {
  const whole = slots.find((slot) => size(slot) >= minutes);
  if (!split || minutes <= minPart) return whole ? { parts: [booking(whole, minutes)], unscheduled: 0 } : { parts: [], unscheduled: minutes };
  const sized = slots.filter((slot) => size(slot) >= minPart);
  const lengths = sized.map(size);
  let remaining = minutes;
  const parts = [];
  for (const [index, slot] of sized.entries()) {
    if (size(slot) >= remaining) return { parts: [...parts, booking(slot, remaining)], unscheduled: 0 };
    const tail = findRemainder(lengths.slice(index + 1), Math.max(minPart, remaining - size(slot)), remaining - minPart, minPart);
    if (Number.isFinite(tail)) {
      parts.push(booking(slot, remaining - tail));
      remaining = tail;
    }
  }
  if (parts.length) return { parts, unscheduled: remaining };
  for (const slot of sized) {
    if (remaining < minPart) break;
    const take = Math.min(remaining, size(slot));
    parts.push(booking(slot, take));
    remaining -= take;
  }
  return { parts, unscheduled: remaining };
}
function minuteLimit(value) {
  return Math.max(0, numeric(value)) || Infinity;
}
function planningCeiling(target) {
  return Math.min(dayMinutes, target + (target <= 15 ? 5 : target <= 35 ? 15 : 30));
}
function taskTimeLimits(task = {}) {
  const total = bounded(task.minutes, 1, dayMinutes, 30);
  const manualMinimum = numeric(task.minimumMinutes);
  const manualTarget = numeric(task.dailyTargetMinutes);
  const manualMaximum = task.dailyMaxMinutes != null && task.dailyMaxMinutes !== "" && numeric(task.dailyMaxMinutes, -1) >= 0;
  const hardMaximum = manualMaximum ? minuteLimit(task.dailyMaxMinutes) : Infinity;
  const automaticTarget = Math.max(manualMinimum, Math.min(total, 60));
  const preferred = manualTarget > 0 ? manualTarget : manualMaximum && hardMaximum < Infinity ? hardMaximum : automaticTarget;
  const target = Math.min(total, hardMaximum, preferred);
  const maximum = manualMaximum ? hardMaximum : planningCeiling(target);
  const automaticMinimum = Math.max(5, Math.min(25, Math.round(total / 20) * 5));
  return {
    minimum: Math.min(target, manualMinimum > 0 ? manualMinimum : automaticMinimum),
    target,
    maximum,
    custom: manualMaximum || manualTarget > 0 || manualMinimum > 0,
    hardMaximum,
    usesPreferredTarget: manualTarget > 0 || !manualMaximum
  };
}
function bookingUsage(tasks, weekStart, today) {
  const byCategoryDay = /* @__PURE__ */ new Map();
  const byCategoryWeek = /* @__PURE__ */ new Map();
  const byTaskDay = /* @__PURE__ */ new Map();
  const weeks = /* @__PURE__ */ new Map();
  const key = (id, day) => `${day}\0${id}`;
  const first = weekStartFor(today, weekStart);
  function week(day) {
    if (!weeks.has(day)) weeks.set(day, weekStartFor(day, weekStart));
    return weeks.get(day);
  }
  function charge(task, day, minutes, categoryId = task.categoryId) {
    const keys = [key(categoryId, day), key(categoryId, week(day)), key(task.id, day)];
    for (const [index, map] of [byCategoryDay, byCategoryWeek, byTaskDay].entries()) {
      map.set(keys[index], (map.get(keys[index]) ?? 0) + minutes);
    }
  }
  for (const task of tasks) {
    const histories = [[task, task.progressLog ?? []], ...Object.entries(task.occurrenceProgress ?? {}).map(([day, row]) => [{ id: `${task.id}\0${day}`, categoryId: task.categoryId }, row?.progressLog ?? []])];
    for (const [owner, entries] of histories) {
      for (const entry of entries) {
        if (!validDate(entry?.day) || entry.day < first || entry.day > today) continue;
        const minutes = Math.max(0, numeric(entry.minutes));
        if (minutes) charge(owner, entry.day, minutes, entry.categoryId ?? owner.categoryId);
      }
    }
  }
  function taskDayMinutes(task, day) {
    return byTaskDay.get(key(task.id, day)) ?? 0;
  }
  function dayLeft(category, day, task) {
    const categoryRoom = minuteLimit(category.dailyMaxMinutes) - (byCategoryDay.get(key(category.id, day)) ?? 0);
    const taskRoom = task ? minuteLimit(task.dailyMaxMinutes) - taskDayMinutes(task, day) : Infinity;
    return Math.max(0, Math.min(categoryRoom, taskRoom));
  }
  function weekLeft(category, day) {
    return Math.max(0, minuteLimit(category.weeklyMaxMinutes) - (byCategoryWeek.get(key(category.id, week(day))) ?? 0));
  }
  return { charge, dayLeft, weekLeft, week, taskDayMinutes, enforced: (category, task) => [category.dailyMaxMinutes, category.weeklyMaxMinutes, task?.dailyMaxMinutes].some((value) => minuteLimit(value) < Infinity) };
}
function addedRanges(left, right, limit) {
  const possible = [];
  for (const a of left) for (const b of right) {
    const low = a[0] + b[0];
    if (low <= limit) possible.push([low, Math.min(limit, a[1] + b[1])]);
  }
  possible.sort((a, b) => a[0] - b[0]);
  const combined = [];
  for (const pair of possible) {
    const last = combined.at(-1);
    if (last && pair[0] <= last[1] + 1) last[1] = Math.max(last[1], pair[1]);
    else combined.push(pair);
  }
  return combined;
}
function allocationGroup(children, limit) {
  const suffix = Array(children.length + 1);
  suffix[children.length] = [[0, 0]];
  for (let i = children.length - 1; i >= 0; i -= 1) suffix[i] = addedRanges(children[i].ranges, suffix[i + 1], limit);
  return { children, suffix, ranges: suffix[0] };
}
function distribute(group, total, parts) {
  if (!total) return;
  if (group.slot) {
    parts.push(booking(group.slot, total));
    return;
  }
  let remaining = total;
  for (const [index, child] of group.children.entries()) {
    if (!remaining) break;
    let amount = 0;
    for (const [low, high] of child.ranges) for (const [afterLow, afterHigh] of group.suffix[index + 1]) {
      const take = Math.min(remaining - afterLow, high);
      if (take >= Math.max(low, remaining - afterHigh)) amount = Math.max(amount, take);
    }
    distribute(child, amount, parts);
    remaining -= amount;
  }
}
function cappedParts(slots, minutes, split, minPart, category, task, usage) {
  const dailyMinimum = Math.ceil(Math.max(0, numeric(task.minimumMinutes)));
  if (!dailyMinimum && !usage.enforced(category, task)) return pickParts(slots, minutes, split, minPart);
  const single = !split || minutes <= minPart;
  const byWeek = /* @__PURE__ */ new Map();
  for (const slot of slots) {
    const max = Math.min(minutes, size(slot), usage.dayLeft(category, slot.day, task), usage.weekLeft(category, slot.day));
    if (single && max >= minutes) return { parts: [booking(slot, minutes)], unscheduled: 0 };
    if (single || max < minPart) continue;
    const week = usage.week(slot.day);
    if (!byWeek.has(week)) byWeek.set(week, /* @__PURE__ */ new Map());
    const days = byWeek.get(week);
    if (!days.has(slot.day)) days.set(slot.day, []);
    days.get(slot.day).push({ slot, ranges: [[0, 0], [minPart, max]] });
  }
  const weeks = [];
  let earlierWeeks = [[0, 0]];
  for (const [week, days] of byWeek) {
    const weekLimit = Math.min(minutes, usage.weekLeft(category, week));
    const groups = [];
    let earlierDays = [[0, 0]];
    for (const [day, slots2] of days) {
      const group2 = allocationGroup(slots2, Math.min(minutes, usage.dayLeft(category, day, task)));
      const minimum = Math.max(0, dailyMinimum - usage.taskDayMinutes(task, day));
      if (dailyMinimum) {
        const completingWeek = addedRanges(earlierDays, group2.ranges, weekLimit);
        if (addedRanges(earlierWeeks, completingWeek, minutes).at(-1)[1] === minutes) {
          weeks.push(allocationGroup([...groups, group2], weekLimit));
          const parts2 = [];
          distribute(allocationGroup(weeks, minutes), minutes, parts2);
          return { parts: parts2, unscheduled: 0 };
        }
        if (minimum > 0) group2.ranges = [[0, 0], ...group2.ranges.filter(([, high]) => high >= minimum).map(([low, high]) => [Math.max(low, minimum), high])];
        earlierDays = addedRanges(earlierDays, group2.ranges, weekLimit);
      }
      groups.push(group2);
    }
    const weekGroup = allocationGroup(groups, weekLimit);
    if (dailyMinimum) earlierWeeks = addedRanges(earlierWeeks, weekGroup.ranges, minutes);
    weeks.push(weekGroup);
  }
  const group = allocationGroup(weeks, minutes);
  const projected = group.ranges.at(-1)[1];
  const parts = [];
  distribute(group, projected, parts);
  return { parts, unscheduled: minutes - projected };
}
function preferredParts(slots, minutes, split, minPart, category, task, usage, due, hasApproval, deadlinePredecessor = false) {
  const limits = taskTimeLimits(task);
  const planWith = (cap) => cappedParts(slots, minutes, split, minPart, category, {
    ...task,
    dailyMaxMinutes: Number.isFinite(cap) ? cap : void 0
  }, usage);
  if (!limits.usesPreferredTarget || !split || deadlinePredecessor) return planWith(limits.hardMaximum);
  const withinTarget = planWith(limits.target);
  const advance = due && !task.occurrenceDay && !task.fixedDay && !nowPriority(task);
  if (!withinTarget.unscheduled && (!advance || slots[0]?.day === withinTarget.parts.at(-1)?.day)) return withinTarget;
  const withinMaximum = limits.target === limits.maximum ? withinTarget : planWith(limits.maximum);
  if (!withinTarget.unscheduled) {
    return !withinMaximum.unscheduled && withinMaximum.parts.at(-1)?.day < withinTarget.parts.at(-1)?.day ? withinMaximum : withinTarget;
  }
  if (!withinMaximum.unscheduled || limits.maximum === limits.hardMaximum) return withinMaximum;
  if (due || hasApproval) return planWith(limits.hardMaximum);
  return withinMaximum;
}
function mergeCandidateSlots(slots) {
  const intervals = [];
  for (const slot of slots.sort((a, b) => a.day.localeCompare(b.day) || a.start - b.start)) {
    const previous = intervals.at(-1);
    if (previous && previous.day === slot.day && previous.blockId === slot.blockId && previous.end >= slot.start) previous.end = Math.max(previous.end, slot.end);
    else intervals.push({ ...slot });
  }
  return intervals;
}
function weekCapacity(rows, usage) {
  const graph = [[], []];
  const named = /* @__PURE__ */ new Map();
  const node = (key) => {
    if (named.has(key)) return named.get(key);
    const id = graph.length;
    graph.push([]);
    named.set(key, id);
    return id;
  };
  function connect(from, to, capacity) {
    if (!(capacity > 0)) return;
    const direct = { to, capacity, reverse: graph[to].length };
    const reverse = { to: from, capacity: 0, reverse: graph[from].length };
    graph[from].push(direct);
    graph[to].push(reverse);
  }
  for (const [index, { slot, categories }] of rows.entries()) {
    const slotId = node(`slot:${index}`);
    connect(0, slotId, size(slot));
    for (const category of categories) {
      const daily = `daily:${slot.day}:${category.id}`;
      const weekly = `weekly:${category.id}`;
      if (!named.has(daily)) {
        if (!named.has(weekly)) connect(node(weekly), 1, usage.weekLeft(category, slot.day));
        connect(node(daily), node(weekly), usage.dayLeft(category, slot.day));
      }
      connect(slotId, node(daily), size(slot));
    }
  }
  let total = 0;
  for (; ; ) {
    const path = Array(graph.length);
    const queue = [0];
    path[0] = { from: -1 };
    for (let i = 0; i < queue.length && !path[1]; i += 1) {
      for (const edge of graph[queue[i]]) {
        if (edge.capacity <= 0 || path[edge.to]) continue;
        path[edge.to] = { from: queue[i], edge };
        queue.push(edge.to);
      }
    }
    if (!path[1]) return total;
    let amount = Infinity;
    for (let i = 1; i !== 0; i = path[i].from) amount = Math.min(amount, path[i].edge.capacity);
    for (let i = 1; i !== 0; i = path[i].from) {
      const { edge } = path[i];
      edge.capacity -= amount;
      graph[i][edge.reverse].capacity += amount;
    }
    total += amount;
  }
}
function pooledCapacity(days, eligible, usage) {
  const rows = days.flatMap((day) => day.open.filter((slot) => !slot.fallback).map((slot) => ({
    slot,
    categories: [...new Set(slot.categoryIds.map((id) => eligible(id, day)).filter(Boolean))]
  })).filter((row) => row.categories.length));
  if (!rows.some((row) => row.categories.some((category) => usage.enforced(category)))) {
    return rows.reduce((total, row) => total + size(row.slot), 0);
  }
  const weeks = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const week = usage.week(row.slot.day);
    if (!weeks.has(week)) weeks.set(week, []);
    weeks.get(week).push(row);
  }
  return [...weeks.values()].reduce((total, group) => total + weekCapacity(group, usage), 0);
}
function withDates(part, day) {
  const wallEnd = part.end === day.gap?.start ? day.gap.end : part.end;
  return { ...part, minutes: size(part), startsAt: timestampForMinute(part.day, part.start, day.timeZone), endsAt: timestampForMinute(part.day, wallEnd, day.timeZone) };
}
function urgentPeriodParts(day, start, end, task) {
  const parts = [];
  const add = (from, to, block) => {
    if (to <= from) return;
    const gap = block ? void 0 : {
      id: `urgent:${task.seriesId ?? task.id}:${from}`,
      start: from,
      end: to,
      day: day.date,
      title: "وقت محجوز لمهمة عاجلة",
      kind: "urgent",
      protected: true
    };
    const period = block ?? gap;
    parts.push({ day: day.date, blockId: period.id, title: period.title, kind: period.kind, start: from, end: to, urgent: true, gap });
  };
  let next = start;
  for (const block of day.blocks) {
    if (block.end <= next) continue;
    if (block.start >= end) break;
    add(next, block.start);
    add(Math.max(next, block.start), Math.min(end, block.end), block);
    next = Math.min(end, block.end);
  }
  add(next, end);
  return parts;
}
function effectiveMilestones(task, indexes) {
  const positions = /* @__PURE__ */ new Map();
  for (const link of linksForTask(task)) {
    const index = indexes.get(link.goalId)?.get(link.milestoneId);
    if (index != null && index < (positions.get(link.goalId) ?? Infinity)) positions.set(link.goalId, index);
  }
  return positions;
}
function milestoneIndexes(goals) {
  return new Map([...goals].map(([id, goal]) => [
    id,
    new Map((goal.milestones ?? []).map((stage, index) => [String(stage.id), index]))
  ]));
}
function milestoneBarriers(tasks, goals, series, through) {
  const indexes = milestoneIndexes(goals);
  const groups = new Map([...goals].map(([id, goal]) => [id, (goal.milestones ?? []).map(() => [])]));
  for (const [id, task] of tasks) for (const [goalId, index] of effectiveMilestones(task, indexes)) {
    groups.get(goalId)[index].push(id);
  }
  const barriers = /* @__PURE__ */ new Map();
  const behind = /* @__PURE__ */ new Map();
  for (const stages of groups.values()) {
    let prior;
    for (const members of stages) {
      if (!members.length) continue;
      const refs = [];
      let unfinished;
      for (const id of members) {
        if (prior) {
          if (!behind.has(id)) behind.set(id, []);
          behind.get(id).push(prior);
        }
        const recurring = series.get(id);
        const task = tasks.get(id);
        if (!recurring || task.completed) refs.push(id);
        else {
          refs.push(...recurring.occurrences.values());
          if (!recurring.until || recurring.until > through) unfinished ??= { taskId: task.id };
        }
      }
      const node = /* @__PURE__ */ Symbol("milestone");
      barriers.set(node, { prior, refs, unfinished });
      prior = node;
    }
  }
  return { barriers, behind };
}
function schedulePlan(state, options, { current, buildDay }, promoted = /* @__PURE__ */ new Set(), protectedDeadlines = null) {
  const now = options.now;
  const from = validDate(options.from) ? options.from : current.date;
  const requestedDays = bounded(options.days, 1, maxDays, 14);
  const visibleDates = sortedDates(from, requestedDays);
  const taskBounds = (state.tasks ?? []).flatMap((task) => {
    const urgent = urgentReservation(task);
    const through2 = validDate(urgent?.day) ? shiftDate(urgent.day, 1) : void 0;
    return [task.earliest, task.due, task.fixedDay, task.calendarSlot?.day, through2, task.repeat?.from, task.repeat?.until];
  });
  const goalBounds = (state.goals ?? []).flatMap((goal) => [
    goal.startDate,
    goal.due,
    ...(goal.milestones ?? []).flatMap((milestone) => [milestone.startDate, milestone.due])
  ]);
  const dated = [visibleDates.at(-1), ...taskBounds, ...goalBounds];
  const lastRelevant = dated.filter(validDate).sort().at(-1);
  const count = bounded(daysBetween(current.date, lastRelevant) + 1, horizonDays, maxDays, horizonDays);
  const planningDates = sortedDates(current.date, count);
  const daysByDate = new Map([.../* @__PURE__ */ new Set([...planningDates, ...visibleDates])].map((date) => [date, buildDay(date)]));
  const workingDays = planningDates.map((date) => daysByDate.get(date));
  const through = planningDates.at(-1);
  const firstAvailableMinute = current.minute + Number(now.getTime() % minuteMs !== 0);
  for (const date of daysByDate.values()) {
    if (date.date < current.date) date.open = [];
    if (date.date === current.date) date.open = date.open.map((slot) => ({ ...slot, start: Math.max(slot.start, firstAvailableMinute) })).filter((slot) => size(slot) > 0);
  }
  const categories = new Map((state.categories ?? []).map((category) => [String(category.id), category]));
  const tasks = new Map((state.tasks ?? []).map((task) => [String(task.id), task]));
  const goals = new Map((state.goals ?? []).map((goal) => [String(goal.id), goal]));
  const { entries, series } = seriesEntries(tasks, planningDates, categories, goals);
  for (const [id, task] of entries) {
    if (task.occurrenceDay && String(task.seriesId) !== options.strictRecurringCalendarId && activeDuration(task) && recordedCalendarWindow(task) && !appointmentFits(task, buildDay(task.occurrenceDay))) {
      entries.set(id, { ...task, calendarSlot: void 0 });
    }
  }
  const weekStart = bounded(state.settings?.weekStart, 0, 6, defaultSettings.weekStart);
  const usage = bookingUsage(tasks.values(), weekStart, current.date);
  const definitions = new Map([...entries].map(([id, task]) => {
    const window = taskGoalWindow(task, goals);
    const allowed = categoriesForTask(task).map((id2) => categories.get(id2)).filter(Boolean);
    const commitmentDue = [task.due, window.end].filter(validDate).sort()[0];
    const milestone = window.milestones.find((item) => item.due === commitmentDue);
    const goal = window.goals.find((item) => item.due === commitmentDue);
    const deadlineSource = commitmentDue && (task.due === commitmentDue ? { kind: "task", title: task.title } : milestone ? { kind: "milestone", title: milestone.title, id: milestone.id } : goal && { kind: "goal", title: goal.title, id: goal.id });
    const canUseReserve = commitmentDue && !task.habit && !task.repeat && !task.calendarSlot && !task.fixedDay && !urgentReservation(task) && !task.approvedSlot && String(task.id) !== String(state.activeFocus?.taskId);
    return [id, {
      task,
      category: allowed[0],
      allowed,
      dates: taskDates(task, window, allowed, current.date),
      dateBoost: datePriorityBoost(task),
      goalPriority: window.rank,
      commitmentDue,
      deadlineSource,
      canUseReserve,
      priorityNow: currentNowPriority(task, current.date) && Boolean(activeDuration(task))
    }];
  }));
  const constrainedDemand = /* @__PURE__ */ new Map();
  if (options.preferConstrained) for (const entry of definitions.values()) {
    if (entry.allowed.length !== 1 || !entry.commitmentDue) continue;
    const categoryId = entry.category.id;
    constrainedDemand.set(categoryId, (constrainedDemand.get(categoryId) ?? 0) + activeDuration(entry.task));
  }
  const hasNow = [...definitions.values()].some((entry) => entry.priorityNow);
  function nowOrder(id, entry) {
    if (entry.task.calendarSlot && (entry.task.occurrenceDay ?? entry.task.calendarSlot.day) === current.date) return 3;
    if (entry.priorityNow) return 1;
    if (protectedDeadlines === true ? entry.dates.due : protectedDeadlines?.has(String(entry.task.seriesId ?? id))) return 2;
    return 0;
  }
  function compareEntries([idA, a], [idB, b]) {
    const urgentA = Boolean(urgentReservation(a.task));
    const urgentB = Boolean(urgentReservation(b.task));
    if (urgentA || urgentB) return Number(urgentB) - Number(urgentA);
    if (hasNow) {
      const order2 = nowOrder(idB, b) - nowOrder(idA, a);
      if (order2) return order2;
      if (a.priorityNow && b.priorityNow) return (a.commitmentDue ?? "9999-12-31").localeCompare(b.commitmentDue ?? "9999-12-31") || b.goalPriority - a.goalPriority;
    }
    return state.settings?.flexibleTime && Number(Boolean(b.task.calendarSlot)) - Number(Boolean(a.task.calendarSlot)) || Number(promoted.has(idB)) - Number(promoted.has(idA)) || (a.dates.due ?? "9999-12-31").localeCompare(b.dates.due ?? "9999-12-31") || Number(Boolean(b.task.calendarSlot)) - Number(Boolean(a.task.calendarSlot)) || taskPriority(a.task) - taskPriority(b.task) || b.dateBoost - a.dateBoost || b.goalPriority - a.goalPriority || (a.task.agendaRank ?? Infinity) - (b.task.agendaRank ?? Infinity);
  }
  const { barriers, behind } = milestoneBarriers(tasks, goals, series, through);
  for (const barrier of barriers.values()) barrier.refs.sort((first, second) => {
    const a = definitions.get(first);
    const b = definitions.get(second);
    return a && b ? compareEntries([first, a], [second, b]) : 0;
  });
  const historicalPrerequisites = /* @__PURE__ */ new Map();
  const recurrenceDates = /* @__PURE__ */ new Map();
  function dependencyId(task) {
    if (task.dependsOn == null || task.dependsOn === "") return null;
    const parent = String(task.dependsOn);
    const recurring = series.get(parent);
    if (!recurring) return parent;
    if (!recurrenceDates.has(parent)) {
      const master = tasks.get(parent);
      const dates2 = [];
      for (const [day2, record] of Object.entries(master.occurrenceProgress ?? {})) {
        if (!validDate(day2) || day2 >= current.date || recurring.from && day2 < recurring.from || recurring.until && day2 > recurring.until || !recurring.days.includes(weekday(day2))) continue;
        const id = `${parent}\0${day2}`;
        const instance = {
          ...master,
          id,
          seriesId: master.id,
          occurrenceDay: day2,
          minutes: record?.estimateMinutes ?? master.minutes,
          doneMinutes: record?.doneMinutes ?? 0
        };
        if (activeDuration(instance)) continue;
        historicalPrerequisites.set(id, instance);
        dates2.push(day2);
      }
      recurrenceDates.set(parent, [...dates2.sort(), ...recurring.occurrences.keys()]);
    }
    const dates = recurrenceDates.get(parent);
    const fixedDay = [task.occurrenceDay, urgentReservation(task)?.day, task.calendarSlot?.day, task.fixedDay].find(validDate);
    const datesForTask = definitions.get(String(task.id))?.dates;
    const preferredDay = activeDuration(task) ? datesForTask?.earliest : [datesForTask?.notBefore, task.completedDay].filter(validDate).sort().at(-1);
    const day = fixedDay ?? preferredDay ?? current.date;
    const occurrence = dates.findLast((date) => date <= day) ?? recurring.occurrences.keys().next().value;
    return occurrence ? `${parent}\0${occurrence}` : parent;
  }
  function prerequisiteTask(id) {
    const master = tasks.get(id);
    return definitions.get(id)?.task ?? historicalPrerequisites.get(id) ?? (master?.completed ? master : void 0);
  }
  function prerequisiteIds(id) {
    const barrier = barriers.get(id);
    if (barrier) return barrier.prior ? [barrier.prior, ...barrier.refs] : barrier.refs;
    const task = prerequisiteTask(id);
    if (!task) return [];
    const explicit = dependencyId(task);
    const stages = behind.get(String(task.seriesId ?? task.id)) ?? [];
    return explicit ? [explicit, ...stages] : stages;
  }
  function prerequisitesReady(id) {
    const visited = /* @__PURE__ */ new Set();
    const checking = /* @__PURE__ */ new Set([id]);
    function ready(next) {
      if (checking.has(next)) return false;
      if (visited.has(next)) return true;
      const barrier = barriers.get(next);
      const task = prerequisiteTask(next);
      if (barrier?.unfinished || !barrier && (!task || activeDuration(task))) return false;
      checking.add(next);
      if (!prerequisiteIds(next).every(ready)) return false;
      checking.delete(next);
      visited.add(next);
      return true;
    }
    return prerequisiteIds(id).every(ready);
  }
  const datedPrerequisites = /* @__PURE__ */ new Set();
  for (const [id, { task, dates }] of definitions) {
    if (!activeDuration(task) || !dates.due && !urgentReservation(task)) continue;
    const pending = [...prerequisiteIds(id)];
    while (pending.length) {
      const parent = pending.pop();
      if (datedPrerequisites.has(parent)) continue;
      datedPrerequisites.add(parent);
      for (const ref of prerequisiteIds(parent)) pending.push(ref);
    }
  }
  const results = /* @__PURE__ */ new Map();
  const visiting = /* @__PURE__ */ new Set();
  const approvalQueue = /* @__PURE__ */ new Map();
  const approvalClaims = /* @__PURE__ */ new Map();
  const approvedInOrder = [...definitions].filter(([, { task }]) => task.approvedSlot && !urgentReservation(task) && (!nowPriority(task) || currentNowPriority(task, current.date))).sort(([, a], [, b]) => (a.task.approvedSlot.approvedAt ?? a.task.createdAt ?? 0) - (b.task.approvedSlot.approvedAt ?? b.task.createdAt ?? 0));
  for (const [id, { task, allowed, dates }] of approvedInOrder) {
    const approval = task.approvedSlot;
    const start = numeric(approval.start, -1);
    const end = Math.min(numeric(approval.end, -1), start + activeDuration(task));
    if (start < 0 || end <= start) continue;
    if ([...approvalClaims.values()].some((claim) => claim.day === approval.day && start < claim.end && end > claim.start)) continue;
    for (const category of allowed) {
      if (approval.categoryId != null && String(approval.categoryId) !== String(category.id) || (task.contiguous || category.split === false) && end - start !== activeDuration(task)) continue;
      const available = availableSlots(workingDays, dates.earliest, dates.due, null, category, true).find((slot) => slot.day === approval.day && (!approval.blockId || String(approval.blockId) === slot.blockId) && slot.start <= start && slot.end >= end);
      if (!available || end - start > Math.min(usage.dayLeft(category, approval.day, task), usage.weekLeft(category, approval.day))) continue;
      approvalClaims.set(id, { ...available, start, end, categoryId: category.id });
      usage.charge(task, approval.day, end - start, category.id);
      break;
    }
  }
  function addPart(task, choice, accounted) {
    const day = daysByDate.get(choice.day);
    day.open = day.open.flatMap((slot) => subtract(slot, choice.start, choice.end));
    const categoryId = choice.categoryId ?? task.categoryId;
    if (!accounted) usage.charge(task, day.date, size(choice), categoryId);
    const result = withDates({
      ...choice,
      taskId: task.seriesId ?? task.id,
      taskTitle: task.title,
      categoryId,
      ...task.occurrenceDay && { occurrenceDay: task.occurrenceDay }
    }, day);
    day.bookings.push(result);
    return result;
  }
  function spareDeadlineSlots(date) {
    if (date.closed) return [];
    const after = date.date === current.date ? firstAvailableMinute : 0;
    const booked = [...date.bookings, ...[...approvalClaims.values()].filter((claim) => claim.day === date.date)];
    return date.blocks.filter((block) => !protectedWorshipBlock(block) && block.end > after).flatMap((block) => {
      const { day, id: blockId, title, kind, end, anchorStart, anchorBasis } = block;
      const slot = {
        day,
        blockId,
        title,
        kind,
        start: Math.max(block.start, after),
        end,
        anchorStart,
        anchorBasis,
        categoryIds: [],
        fallback: true
      };
      return booked.reduce((pieces, booking2) => pieces.flatMap((piece) => subtract(piece, booking2.start, booking2.end)), [slot]);
    });
  }
  const active = state.activeFocus;
  const focusKey = active?.occurrenceDay ? `${active.taskId}\0${active.occurrenceDay}` : String(active?.taskId);
  const focusDefinition = definitions.get(focusKey);
  const focusDay = daysByDate.get(current.date);
  let focusPart;
  let focusCredit = 0;
  if (focusDefinition?.category && !urgentReservation(focusDefinition.task) && (!nowPriority(focusDefinition.task) || currentNowPriority(focusDefinition.task, current.date)) && active.day === current.date && active.dueAt > now.getTime() && activeDuration(focusDefinition.task) && prerequisitesReady(focusKey)) {
    const { task, allowed, dates } = focusDefinition;
    const focusEnd = wallParts(new Date(active.dueAt), focusDay.timeZone);
    const end = focusEnd.date > current.date ? dayMinutes : focusEnd.minute;
    const slot = allowed.flatMap((category) => (active.automaticReserve ? reserveWindows(category, dates, null, null, [focusDay]) : availableSlots([focusDay], dates.earliest, dates.due, null, category, Boolean(active.fallback))).map((item) => ({ ...item, categoryId: category.id }))).find((item) => item.blockId === active.blockId && item.start <= firstAvailableMinute && item.end >= end && (active.categoryId == null || String(active.categoryId) === String(item.categoryId)));
    if (slot && end > firstAvailableMinute) {
      focusCredit = Math.min(activeDuration(task), active.minutes);
      focusPart = addPart(task, {
        ...slot,
        start: firstAvailableMinute,
        end,
        focusing: true,
        ...active.automaticReserve && { automaticReserve: true }
      }, false);
    }
  }
  function calendarWindow(task, remaining, category, dates, lowerBound) {
    const slot = task.calendarSlot;
    const date = task.occurrenceDay ?? slot.day;
    const day = daysByDate.get(date);
    if (!day || date > through || !validDate(slot.day) || !Number.isInteger(slot.start)) return null;
    const options2 = availableSlots([day], dates.earliest, dates.due, lowerBound, category);
    const template = daysByDate.get(slot.day) ?? buildDay(slot.day);
    const source = template.blocks.find((block) => block.id === String(slot.blockId) && block.start <= slot.start && block.end > slot.start);
    const offset = typeof slot.offset === "number" ? slot.offset : slot.start - (source?.anchorStart ?? source?.start);
    const allowance = Math.min(usage.dayLeft(category, date, task), usage.weekLeft(category, date));
    const windowMinutes = slot.end > slot.start ? slot.end - slot.start : Infinity;
    const confirmed = Math.max(0, numeric(task.doneMinutes));
    for (const option of options2) {
      if (option.blockId !== String(slot.blockId)) continue;
      const anchor = Number.isFinite(offset) && Number.isFinite(option.anchorStart) ? option.anchorStart + offset : slot.start;
      const start = anchor + confirmed;
      const underway = date === current.date && option.start === firstAvailableMinute && start < option.start && start + remaining > current.minute;
      if (!Number.isInteger(start) || !underway && start < option.start) continue;
      const limit = Math.min(option.end - start, allowance, windowMinutes - confirmed);
      if (limit > 0) return booking({ ...option, start }, limit);
    }
    return null;
  }
  function continuousWindow(slot, task, category) {
    const hard = taskTimeLimits(task).hardMaximum;
    const capped = { ...task, dailyMaxMinutes: Number.isFinite(hard) ? hard : void 0 };
    return booking(slot, Math.min(size(slot), usage.dayLeft(category, slot.day, capped), usage.weekLeft(category, slot.day)));
  }
  function reserveWindows(category, dates, lowerBound, spareByDay, days2 = workingDays) {
    const windows = [];
    for (const date of days2) {
      if (date.date < dates.earliest || dates.due && date.date > dates.due || lowerBound && date.date < lowerBound.day || validDate(category.startDate) && date.date < category.startDate || (!date.flexible || category.daysOnly) && Array.isArray(category.days) && !category.days.includes(date.weekday)) continue;
      const spare = spareByDay?.get(date.date);
      if (spareByDay && !spare?.length) continue;
      for (const window of spareDeadlineSlots(date)) {
        const start = date.date === lowerBound?.day ? Math.max(window.start, lowerBound.end) : window.start;
        if (!spareByDay) {
          if (start < window.end) windows.push({ ...window, start });
          continue;
        }
        for (const previous of spare) {
          if (previous.blockId !== window.blockId) continue;
          const from2 = Math.max(start, previous.start);
          const end = Math.min(window.end, previous.end);
          if (from2 < end) windows.push({ ...window, start: from2, end });
        }
      }
    }
    return mergeCandidateSlots(windows);
  }
  function projectWithReserve(task, category, normal, regularSlots, reserve, split, minPart) {
    if (!normal.unscheduled || !reserve.length) return normal;
    const available = reserve.flatMap((slot) => regularSlots.filter((regular) => slot.day === regular.day && slot.blockId === regular.blockId).reduce((pieces, regular) => pieces.flatMap((piece) => subtract(piece, regular.start, regular.end)), [slot])).map((slot) => ({ ...slot, automaticReserve: true }));
    if (!available.length) return normal;
    if (!normal.parts.length || normal.unscheduled >= minPart) {
      for (const part of normal.parts) usage.charge(task, part.day, size(part), category.id);
      const added = cappedParts(available, normal.unscheduled, split, minPart, category, task, usage);
      for (const part of normal.parts) usage.charge(task, part.day, -size(part), category.id);
      if (!added.unscheduled) return { parts: [...normal.parts, ...added.parts], unscheduled: 0 };
    }
    const total = normal.parts.reduce((sum, part) => sum + size(part), normal.unscheduled);
    const mixed = [...regularSlots, ...available].sort((a, b) => a.day.localeCompare(b.day) || Number(Boolean(a.automaticReserve)) - Number(Boolean(b.automaticReserve)) || a.start - b.start);
    return cappedParts(mixed, total, split, minPart, category, task, usage);
  }
  function reportContinuous(result, task, slot, remaining) {
    const credited = Math.max(0, numeric(task.doneMinutes));
    const room = slot ? size(slot) : 0;
    result.continuousLimit = credited + room;
    if (!task.occurrenceDay && !nowPriority(task) && room > 0 && remaining > room) {
      result.overflowOption = { day: slot.day, start: slot.start, overflow: {
        blockId: slot.blockId,
        end: slot.end,
        credited,
        until: slot.start + remaining,
        ...slot.categoryId != null && String(slot.categoryId) !== String(task.categoryId) && { categoryId: slot.categoryId }
      } };
    }
  }
  function reservationConflicts(id, day, start, end) {
    const overlaps = (entry) => entry.day === day.date && start < entry.end && end > entry.start;
    return day.blocks.some((block) => protectedWorshipBlock(block) && overlaps(block)) || day.bookings.some(overlaps) || [...approvalClaims].some(([owner, claim]) => owner !== id && overlaps(claim));
  }
  function allDayParts(id, task, slot, dates, lowerBound) {
    const day = daysByDate.get(slot.day);
    if (!day || slot.start !== 0 || slot.overflow || slot.day < dates.earliest || slot.day > through || dates.due && slot.day > dates.due) return [];
    if (lowerBound && (lowerBound.day > slot.day || lowerBound.day === slot.day && lowerBound.end > 0)) return [];
    const barriers2 = day.blocks.filter(protectedWorshipBlock);
    if (day.gap) barriers2.push(day.gap);
    let windows = [{ start: 0, end: dayMinutes }];
    for (const barrier of barriers2) windows = windows.flatMap((part) => subtract(part, barrier.start, barrier.end));
    for (const window of windows) {
      const end = window.end === day.gap?.start ? day.gap.end : window.end;
      const startsAt = timestampForMinute(slot.day, window.start, day.timeZone);
      const endsAt = timestampForMinute(slot.day, end, day.timeZone);
      if (startsAt == null || endsAt == null || endsAt <= startsAt || reservationConflicts(id, day, window.start, window.end)) return [];
    }
    return windows.flatMap((window) => urgentPeriodParts(day, window.start, window.end, task).map((part) => ({ ...part, allDay: true })));
  }
  function heldPeriodParts(id, task, slot, dates, lowerBound, allowed) {
    const day = daysByDate.get(slot.day);
    if (!day || slot.day < dates.earliest || slot.day > through || dates.due && slot.day > dates.due || lowerBound?.day > slot.day) return [];
    const chosen = validWholePeriods(task, slot);
    if (!chosen.length) return [];
    const template = buildDay(slot.day);
    const categorySlots = allowed.flatMap((category) => availableSlots([template], dates.earliest, dates.due, null, category).map((part) => ({ ...part, categoryId: category.id })));
    const categorized = categoriesForTask(task).length > 0;
    return remainingWholePeriods(chosen, task.doneMinutes).flatMap(({ period, start }) => {
      if (lowerBound?.day === slot.day && lowerBound.end > start) return [];
      const block = day.blocks.find((block2) => !protectedWorshipBlock(block2) && matchesReservedPeriod(block2, period));
      const category = categorySlots.find((part) => matchesReservedPeriod(part, period));
      if (!block || categorized && !category || reservationConflicts(id, day, start, period.end)) return [];
      const wallEnd = period.end === day.gap?.start ? day.gap.end : period.end;
      const startsAt = timestampForMinute(slot.day, start, day.timeZone);
      const endsAt = timestampForMinute(slot.day, wallEnd, day.timeZone);
      if (startsAt == null || endsAt == null || endsAt <= now.getTime() || endsAt - startsAt !== (period.end - start) * minuteMs) return [];
      return [{
        day: slot.day,
        blockId: block.id,
        title: block.title,
        kind: block.kind,
        start,
        end: period.end,
        urgent: true,
        wholePeriod: true,
        ...period.partial && { partialPeriod: true },
        ...category && { categoryId: category.categoryId }
      }];
    });
  }
  function urgentParts(id, task, slot, remaining, dates, lowerBound, category, allowed) {
    if (slot.allDay) return allDayParts(id, task, slot, dates, lowerBound);
    if (hasPeriodReservation(slot)) return heldPeriodParts(id, task, slot, dates, lowerBound, allowed);
    const confirmed = Math.max(0, numeric(task.doneMinutes));
    const overflow = slot.overflow;
    const credited = overflow ? numeric(overflow.credited, -1) : 0;
    const worked = confirmed - credited;
    const total = worked + remaining;
    if (!validDate(slot.day) || !Number.isInteger(slot.start) || slot.start < 0 || slot.start >= dayMinutes || total > dayMinutes || worked < 0 || credited < 0 || dates.notBefore && slot.day < dates.notBefore) return [];
    const first = slot.start + worked;
    const end = slot.start + total;
    const firstDay = shiftDate(slot.day, Math.floor(first / dayMinutes));
    const lastDay = shiftDate(slot.day, Math.floor((end - 1) / dayMinutes));
    if (lastDay < current.date || lastDay > through || dates.due && lastDay > dates.due || lowerBound && (lowerBound.day > firstDay || lowerBound.day === firstDay && lowerBound.end > first % dayMinutes)) return [];
    let prefix;
    if (overflow) {
      if (!category || !Number.isInteger(overflow.end) || overflow.end <= slot.start || overflow.end > dayMinutes || Number.isInteger(overflow.until) && end > overflow.until) return [];
      const sourceDay = daysByDate.get(slot.day);
      const source = sourceDay?.blocks.find((block) => block.id === overflow.blockId && block.start <= slot.start && block.end >= overflow.end);
      const prefixEnd = Math.min(overflow.end, end);
      if (slot.day >= current.date && first < prefixEnd) {
        if (!source) return [];
        const start = Math.max(first, slot.day === current.date ? firstAvailableMinute : 0);
        if (prefixEnd > start && !availableSlots([sourceDay], dates.earliest, dates.due, null, category).some((option) => option.blockId === overflow.blockId && option.start <= start && continuousWindow({ ...option, start }, task, category).end >= prefixEnd)) return [];
      }
      if (first < prefixEnd && !source) return [];
      if (first < prefixEnd) prefix = {
        day: slot.day,
        blockId: source.id,
        title: source.title,
        kind: source.kind,
        start: first,
        end: prefixEnd,
        urgent: true,
        overflowPrefix: true
      };
    }
    const parts = [];
    let endsAt;
    for (let offset = Math.floor(first / dayMinutes); offset * dayMinutes < end; offset += 1) {
      const date = shiftDate(slot.day, offset);
      if (!daysByDate.has(date)) daysByDate.set(date, { ...buildDay(date), open: [] });
      const day = daysByDate.get(date);
      const start = Math.max(0, first - offset * dayMinutes);
      const finish = Math.min(dayMinutes, end - offset * dayMinutes);
      const currentStart = timestampForMinute(date, start, day.timeZone);
      const currentEnd = timestampForMinute(date, finish === day.gap?.start ? day.gap.end : finish, day.timeZone);
      if (currentStart == null || currentEnd == null || currentEnd - currentStart !== (finish - start) * minuteMs || endsAt != null && endsAt !== currentStart || reservationConflicts(id, day, start, finish)) return [];
      endsAt = currentEnd;
      if (prefix?.day === date) parts.push(prefix);
      const tailStart = overflow && date === slot.day ? Math.max(start, overflow.end) : start;
      if (tailStart < finish) parts.push(...urgentPeriodParts(day, tailStart, finish, task));
    }
    if (endsAt <= now.getTime()) return [];
    return parts;
  }
  const prerequisiteResults = /* @__PURE__ */ new Map();
  function combinedPrerequisites(id) {
    const barrier = barriers.get(id);
    const result = {};
    for (const parent of prerequisiteIds(id)) {
      const next = resolvePrerequisite(parent);
      result.waitingOn ??= next.waitingOn;
      if (next.waitingForMilestone || barriers.has(parent) && next.waitingOn) result.waitingForMilestone = true;
      if (next.reason === "cycle") result.reason = "cycle";
      else result.reason ??= next.reason;
      const end = next.lowerBound;
      if (end && (!result.lowerBound || end.endsAt > result.lowerBound.endsAt)) result.lowerBound = end;
    }
    if (barrier?.unfinished) {
      result.waitingOn ??= barrier.unfinished;
      result.reason ??= "dependency";
    }
    return result;
  }
  function resolvePrerequisite(id) {
    if (prerequisiteResults.has(id)) return prerequisiteResults.get(id);
    if (visiting.has(id)) return { reason: "cycle" };
    const task = prerequisiteTask(id);
    let result;
    if (task && activeDuration(task)) {
      const placed = place(id);
      result = {
        lowerBound: placed.bookings.at(-1),
        reason: placed.reason === "cycle" ? "cycle" : placed.unscheduled ? "dependency" : void 0,
        waitingForMilestone: placed.waitingForMilestone,
        waitingOn: placed.waitingOn ?? { taskId: task.seriesId ?? task.id, ...task.occurrenceDay && { occurrenceDay: task.occurrenceDay } }
      };
    } else if (task || barriers.has(id)) {
      visiting.add(id);
      result = combinedPrerequisites(id);
      visiting.delete(id);
    } else result = { reason: "dependency" };
    prerequisiteResults.set(id, result);
    return result;
  }
  function place(id) {
    if (results.has(id)) return results.get(id);
    const { task, category, allowed, dates, priorityNow, canUseReserve } = definitions.get(id);
    const urgent = urgentReservation(task);
    const remaining = activeDuration(task);
    const result = {
      bookings: [],
      remaining,
      unscheduled: remaining,
      earliest: dates.earliest,
      due: dates.due ?? (validDate(urgent?.day) ? urgent.day : void 0),
      alternatives: []
    };
    if (remaining && nowPriority(task) && !priorityNow) {
      result.reason = "priority-day";
      results.set(id, result);
      return result;
    }
    if (visiting.has(id)) return { ...result, reason: "cycle" };
    visiting.add(id);
    const { reason: dependencyReason, waitingOn, waitingForMilestone, lowerBound } = remaining ? combinedPrerequisites(id) : {};
    if (waitingOn) result.waitingOn = waitingOn;
    if (waitingForMilestone) result.waitingForMilestone = true;
    const claimed = approvalClaims.get(id);
    const approved = claimed && !dependencyReason && (!lowerBound || lowerBound.day < claimed.day || lowerBound.day === claimed.day && lowerBound.end <= claimed.start) ? claimed : null;
    if (claimed && !approved) usage.charge(task, claimed.day, -size(claimed), claimed.categoryId);
    const ongoing = id === focusKey && focusPart;
    if (remaining) {
      if (options.blockedWholePeriodTaskId === id || hasPeriodReservation(task.urgentSlot) && !urgent) result.reason = "urgent-slot";
      else if (!category && !urgent) result.reason = "category";
      else if (dependencyReason) result.reason = dependencyReason;
      else if (dates.due && dates.due < dates.earliest) result.reason = "deadline";
      else if (urgent) {
        const overflowCategory = urgent.overflow?.categoryId == null ? category : allowed.find((item) => String(item.id) === String(urgent.overflow.categoryId));
        const parts = urgentParts(id, task, urgent, remaining, dates, lowerBound, overflowCategory, allowed);
        if (parts.length) {
          result.bookings = parts.map(({ gap, ...part }) => {
            if (gap) {
              const day = daysByDate.get(part.day);
              day.blocks = [...day.blocks, gap].sort((first, second) => first.start - second.start);
            }
            return addPart(task, urgent.overflow ? { ...part, categoryId: overflowCategory.id } : part, Boolean(urgent.allDay));
          });
          if (urgent.allDay) result.remaining = parts.reduce((minutes, part) => minutes + size(part), 0);
          result.unscheduled = hasPeriodReservation(urgent) ? Math.max(0, remaining - parts.reduce((minutes, part) => minutes + size(part), 0)) : 0;
          if (result.unscheduled) result.reason = "urgent-slot";
        } else result.reason = "urgent-slot";
      } else if (task.calendarSlot) {
        const windows = allowed.map((option) => {
          const window2 = calendarWindow(task, remaining, option, dates, lowerBound);
          return window2 && { ...window2, categoryId: option.id };
        }).filter(Boolean);
        const window = windows.find((item) => size(item) >= remaining) || windows.sort((a, b) => size(b) - size(a))[0];
        if (!ongoing) reportContinuous(result, task, window, remaining);
        const part = ongoing || (window && size(window) >= remaining ? booking(window, remaining) : null);
        if (part) {
          result.bookings = [ongoing || addPart(task, part, false)];
          result.unscheduled = 0;
        } else result.reason = "calendar-slot";
      } else {
        const preference = priorityNow ? void 0 : task.preferredSlot;
        const preferred = (slot) => slot.day === preference?.day && slot.blockId === preference.blockId;
        const approvedMinutes = approved ? size(approved) : 0;
        const plannedFocus = ongoing ? focusCredit : 0;
        const lockedCategory = new Set([approved?.categoryId, ongoing?.categoryId].filter((value) => value != null).map(String));
        const choices = allowed.filter((option) => !lockedCategory.size || lockedCategory.has(String(option.id))).map((category2) => {
          const split2 = !task.contiguous && category2.split !== false;
          const minPart2 = bounded(category2.minPart, 1, dayMinutes, 1);
          const normal = availableSlots(workingDays, dates.earliest, dates.due, ongoing || lowerBound, category2);
          if (priorityNow) normal.sort((a, b) => a.start - b.start);
          const parts2 = approved ? [approved] : [];
          const toPlace = remaining - approvedMinutes - plannedFocus;
          if (toPlace > 0 && !(ongoing && !split2)) {
            const project = (slots) => preferredParts(slots, toPlace, split2, minPart2, category2, task, usage, dates.due, Boolean(approved), datedPrerequisites.has(id));
            const ordered = preference && normal.some(preferred) ? normal.filter((slot) => slot.day >= preference.day).sort((a, b) => a.day.localeCompare(b.day) || Number(preferred(b)) - Number(preferred(a))) : null;
            const nearDay = !priorityNow && state.settings?.flexibleTime && category2.days?.length < 7 && !category2.daysOnly && normal[0] && shiftDate(normal[0].day, 1);
            const favored = nearDay && normal.filter((slot) => slot.day <= nearDay && category2.days.includes(weekday(slot.day)));
            const suggestion = ordered ? project(ordered) : favored?.length ? project(favored) : null;
            const regular = suggestion && !suggestion.unscheduled ? suggestion : project(normal);
            let projection = regular;
            if (regular.unscheduled && canUseReserve && options.reservePlan?.tasks[id]?.unscheduled) {
              const reserves2 = reserveWindows(category2, dates, ongoing || lowerBound, options.reservePlan.spare);
              const rescue = projectWithReserve(task, category2, regular, normal, reserves2, split2, minPart2);
              if (!rescue.unscheduled) projection = rescue;
            }
            parts2.push(...projection.parts);
          }
          parts2.sort((a, b) => a.day.localeCompare(b.day) || a.start - b.start);
          const booked = parts2.reduce((minutes, part) => minutes + size(part), 0);
          const reserveMinutes = parts2.reduce((minutes, part) => minutes + (part.automaticReserve ? size(part) : 0), 0);
          const preferredFirst = Boolean(parts2[0] && preferred(parts2[0]));
          const start = parts2[0] ? timestampForMinute(parts2[0].day, parts2[0].start, daysByDate.get(parts2[0].day).timeZone) : Infinity;
          return { category: category2, split: split2, minPart: minPart2, normal, parts: parts2, booked, reserveMinutes, preferredFirst, start };
        });
        const selected = choices.sort((a, b) => b.booked - a.booked || a.reserveMinutes - b.reserveMinutes || Number(b.preferredFirst) - Number(a.preferredFirst) || (constrainedDemand.get(a.category.id) ?? 0) - (constrainedDemand.get(b.category.id) ?? 0) || a.start - b.start)[0];
        const { parts, split, minPart } = selected;
        if (!split && !approved && !ongoing) {
          const windows = choices.flatMap((option) => option.normal.map((slot) => ({ ...continuousWindow(slot, task, option.category), categoryId: option.category.id }))).filter((slot) => size(slot) > 0);
          const first = parts[0];
          const placed = first && windows.find((slot) => slot.day === first.day && slot.blockId === first.blockId && slot.start === first.start && String(slot.categoryId) === String(selected.category.id));
          const preferred2 = preference && windows.filter((slot) => slot.day === preference.day && slot.blockId === preference.blockId);
          const limit = (preferred2?.length ? preferred2 : windows).reduce((longest, slot) => !longest || size(slot) > size(longest) ? slot : longest, null);
          reportContinuous(result, task, first?.automaticReserve && first || placed || limit, remaining);
        }
        result.bookings = [...ongoing ? [ongoing] : [], ...parts.map((part) => addPart(task, { ...part, categoryId: selected.category.id }, part === approved))];
        result.unscheduled = Math.max(0, remaining - plannedFocus - selected.booked);
        if (result.unscheduled) {
          result.reason = task.approvedSlot && !approved ? "approval" : dates.earliest > through ? "horizon" : "capacity";
          if (!approved && !ongoing) approvalQueue.set(id, { task, parts, category: selected.category, dates, split, minPart, lowerBound });
        }
      }
    }
    visiting.delete(id);
    results.set(id, result);
    return result;
  }
  const sorted = [...definitions].sort(compareEntries);
  for (const [id] of sorted) place(id);
  let order = 0;
  for (const entry of results.values()) entry.order = order++;
  for (const [id, { task, parts, category, dates, split, minPart, lowerBound }] of options.includeAlternatives === false ? [] : approvalQueue) {
    const result = results.get(id);
    const amount = split && result.remaining >= minPart ? Math.max(result.unscheduled, minPart) : result.unscheduled;
    const regular = mergeCandidateSlots([...parts, ...availableSlots(workingDays, dates.earliest, dates.due, lowerBound, category)]);
    for (const part of parts) usage.charge(task, part.day, -size(part));
    for (const slot of availableSlots(workingDays, dates.earliest, dates.due, lowerBound, category, true)) {
      if (result.alternatives.length >= 3) break;
      if (amount > Math.min(size(slot), usage.dayLeft(category, slot.day, task), usage.weekLeft(category, slot.day))) continue;
      usage.charge(task, slot.day, amount);
      const remainder = result.remaining - amount;
      const fits = !remainder || !preferredParts(regular, remainder, split, minPart, category, task, usage, dates.due, true).unscheduled;
      usage.charge(task, slot.day, -amount);
      if (fits) result.alternatives.push(withDates(booking(slot, amount), daysByDate.get(slot.day)));
    }
    for (const part of parts) usage.charge(task, part.day, size(part));
  }
  function deadlineForecast() {
    if (!options.deadlineForecast) return void 0;
    const warnings = [];
    for (const [id, { task, commitmentDue, deadlineSource, canUseReserve, dates, allowed }] of definitions) {
      let checkSpace = function(minutes, after, includeReserve) {
        let best = { unscheduled: minutes };
        for (const category of allowed) {
          const split = !task.contiguous && category.split !== false;
          const minPart = bounded(category.minPart, 1, dayMinutes, 1);
          const next = [
            ...availableSlots(workingDays, dates.earliest, dates.due, after, category),
            ...result.bookings.filter((part) => String(part.categoryId) === String(category.id) && (!after || part.day >= after.day)).map((part) => part.day === after?.day ? { ...part, start: Math.max(part.start, after.end) } : part).filter((part) => size(part) > 0)
          ];
          const regularSlots = mergeCandidateSlots(next);
          const regular = cappedParts(regularSlots, minutes, split, minPart, category, task, usage);
          if (!regular.unscheduled) return { unscheduled: 0 };
          const attempted = includeReserve ? projectWithReserve(task, category, regular, regularSlots, reserveWindows(category, dates, after), split, minPart) : regular;
          if (!attempted.unscheduled) {
            const borrowed = attempted.parts.filter((part) => part.automaticReserve);
            if (!borrowed.length) return { unscheduled: 0 };
            const reserveMinutes = borrowed.reduce((sum, part) => sum + size(part), 0);
            if (best.unscheduled || reserveMinutes < best.reserveMinutes) {
              best = { unscheduled: 0, reserve: withDates(borrowed[0], daysByDate.get(borrowed[0].day)), reserveMinutes };
            }
          } else {
            if (attempted.unscheduled < best.unscheduled) best = { unscheduled: attempted.unscheduled };
          }
        }
        return best;
      };
      const result = results.get(id);
      if (!commitmentDue || commitmentDue > through || task.habit || !result?.remaining) continue;
      const context = {
        taskId: task.seriesId ?? task.id,
        due: dates.due,
        deadlineSource,
        ...task.occurrenceDay && { occurrenceDay: task.occurrenceDay }
      };
      const reserved = result.bookings.filter((part) => part.automaticReserve);
      if (result.unscheduled) {
        warnings.push({
          ...context,
          kind: "shortfall",
          minutes: result.unscheduled,
          ...result.waitingOn && { waitingOn: result.waitingOn }
        });
        continue;
      }
      if (reserved.length) {
        warnings.push({ ...context, kind: "reserve", minutes: reserved.reduce((sum, part) => sum + size(part), 0), reserve: reserved[0] });
        continue;
      }
      const booking2 = result.bookings.find((part) => part.startsAt >= now.getTime() && !(part.day === current.date && part.start === firstAvailableMinute && daysByDate.get(part.day).blocks.some((block) => block.id === part.blockId && block.start < part.start)));
      if (!canUseReserve || !booking2 || booking2.startsAt - now.getTime() > 2 * dayMs) continue;
      for (const part of result.bookings) usage.charge(task, part.day, -size(part), part.categoryId);
      const ifMissed = checkSpace(result.remaining, booking2, true);
      if (ifMissed.unscheduled) warnings.push({ ...context, kind: "miss-deadline", minutes: ifMissed.unscheduled, booking: booking2 });
      else if (ifMissed.reserve) warnings.push({ ...context, kind: "miss-reserve", minutes: ifMissed.reserveMinutes, booking: booking2, reserve: ifMissed.reserve });
      else {
        const buffer = Math.min(30, Math.max(5, Math.ceil(result.remaining / 25) * 5));
        const projected = checkSpace(result.remaining + buffer, null, false);
        if (projected.unscheduled) warnings.push({ ...context, kind: "overrun", minutes: projected.unscheduled, booking: booking2 });
      }
      for (const part of result.bookings) usage.charge(task, part.day, size(part), part.categoryId);
    }
    return warnings;
  }
  function eligibleForDay(id, day) {
    const category = categories.get(id);
    return category && (!validDate(category.startDate) || day.date >= category.startDate) && (!Array.isArray(category.days) || day.flexible && !category.daysOnly || category.days.includes(day.weekday)) ? category : void 0;
  }
  const taskResults = new Map([...tasks.keys()].map((id) => {
    const recurring = series.get(id);
    if (!recurring) return [id, results.get(id)];
    const occurrences = Object.fromEntries([...recurring.occurrences].map(([day, key]) => [day, results.get(key)]));
    const all = Object.values(occurrences);
    const next = all.find((result) => result.remaining);
    return [id, {
      remaining: next?.remaining ?? 0,
      unscheduled: next?.unscheduled ?? 0,
      reason: next?.reason,
      waitingOn: next?.waitingOn,
      waitingForMilestone: next?.waitingForMilestone,
      due: recurring.until,
      order: next?.order ?? all[0]?.order,
      continuousLimit: next?.continuousLimit,
      alternatives: [],
      bookings: all.flatMap((result) => result.bookings),
      occurrences
    }];
  }));
  function workStatus(goal, milestone) {
    const goalId = String(goal.id);
    const items = [...tasks].filter(([, task]) => linksForTask(task).some((link) => link.goalId === goalId && (!milestone || link.milestoneId === String(milestone.id))));
    const projections = items.map(([id]) => taskResults.get(id));
    const fields = new Set([goal.categoryId, ...items.flatMap(([, task]) => categoriesForTask(task))].filter((value) => value != null).map(String));
    const due = [goal.due, milestone?.due].filter(validDate).sort()[0];
    const fromDate = [current.date, goal.startDate, milestone?.startDate].filter(validDate).sort().at(-1);
    const end = due && due < through ? due : through;
    const inWindow = workingDays.filter((date) => date.date >= fromDate && date.date <= end);
    const available = pooledCapacity(inWindow, (id, day) => !fields.size || fields.has(id) ? eligibleForDay(id, day) : void 0, usage);
    return {
      completed: projections.filter((item) => !item.remaining).length,
      total: projections.length,
      remaining: projections.reduce((sum, item) => sum + item.remaining, 0),
      unscheduled: projections.reduce((sum, item) => sum + item.unscheduled, 0),
      available,
      due,
      through: end
    };
  }
  const goalStatus = Object.fromEntries([...goals].map(([id, goal]) => [id, {
    ...workStatus(goal),
    milestones: Object.fromEntries((goal.milestones ?? []).map((item) => [item.id, workStatus(goal, item)]))
  }]));
  const deadlineWarnings = deadlineForecast();
  const days = visibleDates.map((date) => {
    const record = daysByDate.get(date);
    const { open, gap, ...day } = record;
    const free = open.filter((slot) => !slot.fallback);
    return {
      ...day,
      ...gap && { clockGap: gap },
      bookings: day.bookings.sort((a, b) => a.start - b.start),
      free,
      availableMinutes: pooledCapacity([record], eligibleForDay, usage)
    };
  });
  const reserves = options.includeReserves ? workingDays.flatMap((day) => day.open.filter((slot) => slot.fallback).map((slot) => withDates(slot, day))) : [];
  const spareReserve = options.collectSpare ? new Map(workingDays.map((day) => [day.date, spareDeadlineSlots(day)])) : void 0;
  return {
    days,
    tasks: Object.fromEntries(taskResults),
    goals: goalStatus,
    today: current.date,
    through,
    weekStart,
    ...deadlineWarnings && { deadlineWarnings },
    ...spareReserve && { spareReserve },
    ...options.includeReserves && { reserves }
  };
}
function deadlineShortfall(before, after) {
  if (after?.occurrences) return Object.entries(after.occurrences).reduce((minutes, [day, instance]) => minutes + deadlineShortfall(before?.occurrences?.[day], instance), 0);
  return after?.due ? Math.max(0, after.unscheduled - (before?.due ? before.unscheduled : 0)) : 0;
}
function taskInstances(projection) {
  if (!projection) return [];
  return projection.occurrences ? Object.entries(projection.occurrences) : [[void 0, projection]];
}
function planDisplacements(tasks, previous, plan, excludedId, { protectFlexible = false } = {}) {
  return tasks.flatMap((task) => {
    if (String(task.id) === String(excludedId)) return [];
    const before = previous.tasks[task.id];
    const after = plan.tasks[task.id];
    if (!before || !after) return [];
    const shortfall = taskInstances(before).reduce((minutes, [day, instance]) => {
      const next = day ? after.occurrences?.[day] : after;
      if (!next && (task.repeat?.until || task.due || instance.bookings.some((part) => part.urgent || task.calendarSlot))) {
        return minutes + instance.remaining - instance.unscheduled;
      }
      if (protectFlexible && next) return minutes + Math.max(0, next.unscheduled - instance.unscheduled);
      return minutes + (instance.due ? deadlineShortfall(instance, next) : 0);
    }, 0);
    const lostApproval = task.approvedSlot && before.bookings.some((prior) => prior.fallback && !after.bookings.some((part) => part.fallback && part.day === prior.day && part.start === prior.start && part.end === prior.end));
    const lostFocus = before.bookings.some((prior) => prior.focusing && !after.bookings.some((part) => part.focusing && part.day === prior.day && part.start === prior.start && part.end === prior.end));
    return shortfall || lostApproval || lostFocus ? [{ task, shortfall }] : [];
  });
}
function movableDeadlineSlots(tasks, plan, originalDays, categories) {
  const shared = [];
  const windows = /* @__PURE__ */ new Map();
  for (const task of tasks) {
    if (nowPriority(task) || Number(task.priority) === 1 || task.calendarSlot || task.fixedDay || urgentReservation(task)) continue;
    for (const [, status] of taskInstances(plan.tasks[task.id])) {
      if (!status.due) continue;
      const parts = status.bookings.filter((part) => !part.fallback && !part.focusing);
      if (!parts.length) continue;
      const category = categories.get(String(parts[0].categoryId));
      if (!category) continue;
      if (task.approvedSlot || task.dependsOn) {
        shared.push(...parts);
        continue;
      }
      const key = `${category.id}\0${status.earliest}\0${status.due}`;
      if (!windows.has(key)) windows.set(key, { category, start: status.earliest, end: status.due, parts: [] });
      windows.get(key).parts.push(...parts);
    }
  }
  for (const { category, start, end, parts } of windows.values()) {
    const eligible = availableSlots(originalDays, start, end, null, category);
    if (eligible.reduce((minutes, slot) => minutes + size(slot), 0) > parts.reduce((minutes, part) => minutes + size(part), 0)) {
      shared.push(...parts);
    }
  }
  return shared;
}
function planCalendar(state, now) {
  const calendar = calendarFor(state);
  const current = scheduleClock(state.settings, now, calendar.baseZone);
  const days = /* @__PURE__ */ new Map();
  return {
    current,
    days,
    buildDay(date) {
      if (!days.has(date)) days.set(date, calendar.buildDay(date));
      return { ...days.get(date), bookings: [] };
    }
  };
}
function releaseExpiredAppointments(state, calendar) {
  const { current, buildDay } = calendar;
  let changed = false;
  const tasks = state.tasks?.map((task) => {
    if (!activeDuration(task) || task.repeat || task.habit || task.occurrenceDay || task.urgentSlot || nowPriority(task) || String(task.id) === String(state.activeFocus?.taskId)) return task;
    const slot = task.calendarSlot;
    const fixedExpired = validDate(task.fixedDay) && task.fixedDay < current.date;
    let slotExpired = validDate(slot?.day) && slot.day < current.date;
    if (slot?.day === current.date && Number.isInteger(slot.start)) {
      const source = Number.isFinite(slot.offset) && buildDay(slot.day).blocks.find((block) => block.id === String(slot.blockId));
      const start = Number.isFinite(source?.anchorStart) ? source.anchorStart + slot.offset : slot.start;
      const capacity = slot.end > slot.start ? slot.end - slot.start : dayMinutes;
      const minutes = Math.min(capacity, bounded(task.minutes, 0, dayMinutes, 0));
      slotExpired = minutes > 0 && current.minute >= start + minutes;
    }
    if (!slotExpired && !fixedExpired) return task;
    changed = true;
    return { ...task, ...slotExpired && { calendarSlot: void 0 }, ...fixedExpired && { fixedDay: void 0 } };
  });
  return changed ? { ...state, tasks } : state;
}
function recordedCalendarWindow(task) {
  const slot = task.calendarSlot;
  return Number.isInteger(slot?.windowStart) && Number.isInteger(slot.start) && slot.start >= slot.windowStart && slot.end >= slot.start + task.minutes;
}
function appointmentFits(task, day) {
  const slot = task.calendarSlot;
  const categories = categoriesForTask(task);
  const duration = bounded(task.minutes, 0, dayMinutes * 60, 0);
  return day.open.some((period) => {
    if (period.fallback || period.blockId !== String(slot.blockId) || !period.categoryIds.some((id) => categories.includes(id))) return false;
    const start = Number.isFinite(slot.offset) && Number.isFinite(period.anchorStart) ? period.anchorStart + slot.offset : slot.start;
    return start >= period.start && start + duration <= period.end;
  });
}
function reflowCalendarAppointments(state, calendar, previousCalendar = null) {
  let changed = false;
  const tasks = state.tasks?.map((task) => {
    const slot = task.calendarSlot;
    if (!validDate(slot?.day) || slot.day < calendar.current.date || !Number.isInteger(slot.start) || !activeDuration(task) || task.repeat || task.habit || task.occurrenceDay || task.urgentSlot || task.approvedSlot || nowPriority(task) || String(task.id) === String(state.activeFocus?.taskId)) return task;
    const bookedBefore = previousCalendar ? appointmentFits(task, previousCalendar.buildDay(slot.day)) : recordedCalendarWindow(task);
    if (!bookedBefore || appointmentFits(task, calendar.buildDay(slot.day))) return task;
    changed = true;
    return { ...task, calendarSlot: void 0, earliest: [task.earliest, slot.day].filter(validDate).sort().at(-1) };
  });
  return changed ? { ...state, tasks } : state;
}
function buildPlan(state = {}, options = {}) {
  const now = new Date(options.now ?? Date.now());
  const calendar = planCalendar(state, now);
  const available = reflowCalendarAppointments(releaseExpiredAppointments(state, calendar), calendar);
  return planWithCalendar(available, { ...options, now, deadlineForecast: options.deadlineForecast !== false }, calendar);
}
function planWithCalendar(state, clock, templates) {
  if (!state.settings?.automaticSchedule || !state.settings.flexibleTime) {
    return rankedPlanWithCalendar(state, { ...clock, deadlineForecast: false }, templates);
  }
  const tasks = state.tasks ?? [];
  const goals = new Map((state.goals ?? []).map((goal) => [String(goal.id), goal]));
  const realDeadlines = tasks.filter((task) => validDate(task.due) || taskGoalWindow(task, goals).end);
  if (!realDeadlines.some(activeDuration)) return rankedPlanWithCalendar(state, clock, templates);
  const scheduling = { ...clock, collectSpare: true };
  const shortages = (plan2) => realDeadlines.filter((task) => taskInstances(plan2.tasks[task.id]).some(([, item]) => validDate(item.due) && item.unscheduled));
  const improves = (before, after) => !planDisplacements(tasks, before, after).length && shortages(before).some((task) => deadlineShortfall(after.tasks[task.id], before.tasks[task.id]) > 0);
  let plan = rankedPlanWithCalendar(state, scheduling, templates);
  if (shortages(plan).length && tasks.some((task) => categoriesForTask(task).length > 1 && activeDuration(task))) {
    const alternative = rankedPlanWithCalendar(state, { ...scheduling, preferConstrained: true }, templates);
    if (improves(plan, alternative)) plan = alternative;
  }
  if (shortages(plan).length && [...plan.spareReserve.values()].some((slots) => slots.length > 0)) {
    const rescued = rankedPlanWithCalendar(state, {
      ...scheduling,
      preferConstrained: true,
      reservePlan: { spare: plan.spareReserve, tasks: plan.tasks }
    }, templates);
    if (improves(plan, rescued)) plan = rescued;
  }
  const { spareReserve, ...visible } = plan;
  return visible;
}
function rankedPlanWithCalendar(state, clock, templates) {
  const { current, days } = templates;
  const tasks = state.tasks ?? [];
  const activeNow = tasks.filter((task) => currentNowPriority(task, current.date) && activeDuration(task));
  const otherTasks = tasks.filter((task) => !nowPriority(task));
  function schedule(promoted2) {
    const ranked = schedulePlan(state, clock, templates, promoted2);
    if (!activeNow.some((task) => ranked.tasks[task.id]?.bookings.length) || !otherTasks.some((task) => taskInstances(ranked.tasks[task.id]).some(([, instance]) => instance.due && instance.unscheduled))) return ranked;
    const deadlinesFirst = schedulePlan(state, clock, templates, promoted2, true);
    const displaced = planDisplacements(otherTasks, deadlinesFirst, ranked);
    if (!displaced.length) return ranked;
    const protect = new Set(displaced.map(({ task }) => String(task.id)));
    const guarded = schedulePlan(state, clock, templates, promoted2, protect);
    return planDisplacements(otherTasks, deadlinesFirst, guarded).length ? deadlinesFirst : guarded;
  }
  const baseline = schedule();
  if (!state.settings?.flexibleTime) return baseline;
  const importantUrgent = tasks.filter((task) => Number(task.priority) === 1);
  const highestPriority = [...activeNow, ...importantUrgent];
  const urgent = importantUrgent.filter((task) => !task.calendarSlot && !task.fixedDay && !task.repeat?.days?.length && !urgentReservation(task) && String(task.id) !== String(state.activeFocus?.taskId) && baseline.tasks[task.id]?.remaining && !baseline.tasks[task.id].due);
  if (!urgent.length) return baseline;
  const today = days.get(baseline.today);
  const minute = current.minute + Number(clock.now.getTime() % minuteMs !== 0);
  const originalDays = [...days.values()].filter((day) => day.date >= baseline.today && day.date <= baseline.through).map((day) => day !== today ? day : { ...day, open: day.open.map((slot) => ({ ...slot, start: Math.max(slot.start, minute) })) });
  const categories = new Map((state.categories ?? []).map((category) => [String(category.id), category]));
  const sharedSlots = movableDeadlineSlots(tasks, baseline, originalDays, categories);
  const startAt = (task) => task.bookings[0]?.startsAt ?? Infinity;
  const candidates = urgent.filter((task) => {
    const booking2 = baseline.tasks[task.id];
    const categoryIds = categoriesForTask(task);
    return sharedSlots.some((slot) => slot.day >= booking2.earliest && slot.startsAt < startAt(booking2) && slot.categoryIds.some((id) => categoryIds.includes(id)));
  }).sort((a, b) => baseline.tasks[a.id].order - baseline.tasks[b.id].order);
  if (!candidates.length) return baseline;
  const ids = candidates.map((task) => String(task.id));
  const protectsPriority = (previous, next) => highestPriority.every((task) => taskInstances(previous.tasks[task.id]).every(([day, before]) => {
    const after = day ? next.tasks[task.id]?.occurrences?.[day] : next.tasks[task.id];
    return after && startAt(after) <= startAt(before) && after.unscheduled <= before.unscheduled;
  }));
  const protectedPlan = (next, previous) => !planDisplacements(tasks, baseline, next).length && protectsPriority(previous, next);
  const advances = (next, previous, id) => startAt(next.tasks[id]) < startAt(previous.tasks[id]);
  const first = schedule(new Set(ids));
  if (protectedPlan(first, baseline) && ids.some((id) => advances(first, baseline, id))) return first;
  let chosen = baseline;
  const promoted = /* @__PURE__ */ new Set();
  if (ids.length > 1) for (const id of ids) {
    const trial = schedule(/* @__PURE__ */ new Set([...promoted, id]));
    if (protectedPlan(trial, chosen) && advances(trial, chosen, id)) {
      promoted.add(id);
      chosen = trial;
    }
  }
  return chosen;
}

// dot-tasky-preview.mjs
var datePattern = /^\d{4}-\d{2}-\d{2}$/;
var explicitOffset = /(?:Z|[+-]\d{2}:\d{2})$/;
var at = (hour, minute = 0) => hour * 60 + minute;
function validDay(day) {
  if (typeof day !== "string" || !datePattern.test(day)) return false;
  const time = /* @__PURE__ */ new Date(day + "T00:00:00Z");
  return Number.isFinite(time.valueOf()) && time.toISOString().slice(0, 10) === day;
}
function preview(input) {
  const { state, now, from, days = 1, busy = [], calendarReadThrough } = input;
  if (!state?.settings?.timeZone && !state?.settings?.location?.timeZone) throw new Error("Set the confirmed time zone.");
  if (![state.tasks, state.categories, state.goals].every(Array.isArray)) throw new Error("Supply state.tasks, state.categories and state.goals arrays.");
  if (typeof now !== "string" || !explicitOffset.test(now) || !Number.isFinite(Date.parse(now))) throw new Error("Set now to an ISO timestamp with an explicit offset.");
  if (!validDay(from) || !Number.isInteger(days) || days < 1 || days > 14) throw new Error("Set a valid from date and 1 to 14 visible days.");
  const zone = state.settings.location?.timeZone || state.settings.timeZone;
  if (from < todayKey(new Date(now), zone)) throw new Error("Start on or after today in the supplied zone.");
  if (!Array.isArray(busy)) throw new Error("Supply busy as an array of local calendar intervals.");
  if (!validDay(calendarReadThrough) || calendarReadThrough < from) throw new Error("Set the latest local date verified in Google Calendar.");
  const settings = { ...state.settings, overrides: { ...state.settings.overrides } };
  const unavailable = /* @__PURE__ */ new Map();
  for (const [index, interval] of busy.entries()) {
    const { day, start, end } = interval;
    if (!validDay(day) || day > calendarReadThrough || !Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > 1440 || end <= start) {
      throw new Error("Invalid busy interval " + index + ". Split overnight events at local midnight.");
    }
    const existing = unavailable.get(day) || [];
    existing.push({ start, end });
    unavailable.set(day, existing);
  }
  for (const [day, intervals] of unavailable) {
    const blocks = configuredPeriodsForDay(settings, day);
    settings.overrides[day] = { ...settings.overrides[day], blocks: [
      ...intervals.map(({ start, end }, index) => ({
        id: "dot-external-busy-" + day + "-" + index,
        kind: "commute",
        title: "Existing calendar commitment",
        start,
        end
      })),
      ...blocks
    ] };
  }
  const result = buildPlan({ ...state, settings }, { now, from, days });
  const guardConflicts = [];
  for (const [taskId, task] of Object.entries(result.tasks)) {
    for (const booking2 of task.bookings) {
      if (booking2.day > calendarReadThrough) {
        guardConflicts.push({ taskId, day: booking2.day, start: booking2.start, end: booking2.end, reason: "calendar-date-not-verified" });
      } else if ((unavailable.get(booking2.day) || []).some(({ start, end }) => booking2.start < end && start < booking2.end)) {
        guardConflicts.push({ taskId, day: booking2.day, start: booking2.start, end: booking2.end, reason: "outside-calendar-conflict" });
      }
    }
  }
  return { mode: "preview", persisted: false, calendarReadThrough, guardConflicts, plan: result };
}
export { preview };
