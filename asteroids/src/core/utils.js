'use strict';

const wrapAround = (value, maximum) => ((value % maximum) + maximum) % maximum;
const distanceBetween = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);
const randomBetween = (minimum, maximum) => minimum + Math.random() * (maximum - minimum);
const randomIntBetween = (minimum, maximum) => Math.floor(randomBetween(minimum, maximum + 1));
