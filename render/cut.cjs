'use strict';
const full=process.env.EFFECTIVE_BRICK_CUT==='full';
const story=full?require('./walkthrough.cjs'):require('./sequence.cjs');
module.exports={full,intro:2.1,closing:story.duration-2.415,...story};
