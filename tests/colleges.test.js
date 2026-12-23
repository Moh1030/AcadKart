import assert from 'node:assert/strict';
import { getNearbyCollegesSummary } from '../src/utils/colleges.js';

// 1. Signed out / no area / loading
const defaultText =
  'Whatever your college life needs, buy or rent it from a verified student at a college near you.';
assert.equal(getNearbyCollegesSummary([], '').text, defaultText);
assert.equal(
  getNearbyCollegesSummary([{ areaKey: 'bihar__patna', sellerCollege: 'IIT Patna' }], 'bihar__patna', { loading: true }).text,
  defaultText
);

// 2. Area known, no listings
assert.equal(
  getNearbyCollegesSummary([], 'bihar__patna').text,
  'Whatever your college life needs, buy or rent it from verified students. Be the first at your college, list something today.'
);

// 3. Area known, exactly 1 college
const one = [
  { areaKey: 'bihar__patna', sellerCollege: 'IIT Patna', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'IIT Patna', status: 'sold' }, // ignored
  { areaKey: 'delhi__new-delhi', sellerCollege: 'IIT Delhi', status: 'active' }, // other area
];
assert.equal(
  getNearbyCollegesSummary(one, 'bihar__patna').text,
  'Whatever your college life needs, buy or rent it from verified students at IIT Patna.'
);

// 4. Area known, exactly 2 colleges (sorted by count desc)
const two = [
  { areaKey: 'bihar__patna', sellerCollege: 'NIT Patna', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'IIT Patna', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'IIT Patna', status: 'active' },
];
assert.equal(
  getNearbyCollegesSummary(two, 'bihar__patna').text,
  'Whatever your college life needs, buy or rent it from verified students at IIT Patna and NIT Patna.'
);

// 5. Area known, 3+ colleges (names top 2, counts the rest)
const six = [
  { areaKey: 'bihar__patna', sellerCollege: 'IIT Patna', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'IIT Patna', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'IIT Patna', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'NIT Patna', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'NIT Patna', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'Patna College', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'BN College', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'AN College', status: 'active' },
  { areaKey: 'bihar__patna', sellerCollege: 'Magadh Mahila', status: 'active' },
];
assert.equal(
  getNearbyCollegesSummary(six, 'bihar__patna').text,
  'Whatever your college life needs, buy or rent it from verified students at IIT Patna, NIT Patna and 4 more colleges near you.'
);

console.log('PASSED: all 5 getNearbyCollegesSummary cases');
