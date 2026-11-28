const svgCaptcha = require('svg-captcha');
const Captcha = require('../models/captcha');
const appError = require('../utils/appError');

// 2 mins
const CAPTCHA_TIMELIMIT = 2 * 60 * 1000;

const createCaptcha = async () => {
  // generates two properties = text and data for captcha
  const captcha = svgCaptcha.create({
    size: 5,
    noise: 2,
    color: true,
    // to remove confusing chars which looks same
    ignoreChars: '0o1ilI',
  });

  // saves the answer and exact expiry into mongo db
  const record = await Captcha.create({
    answer: captcha.text.toLowerCase(),
    expiresAt: new Date(Date.now() + CAPTCHA_TIMELIMIT),
  });

  console.log(`[DEV CAPTCHA] Answer: ${captcha.text}`);
  return {
    // to indicate that this is a system managed field and not clash with user defined id elsewhere.
    captchaID: record._id,
    image: captcha.data,
  };
};

const verifyCaptcha = async (captchaID, userAnswer) => {
  // if captcha id and useranswer is empty
  if (!captchaID || !userAnswer) {
    throw new appError('Captcha ID and Answer are required', 400);
  }
  // to ensure bots dont guess n number of times
  const record = await Captcha.findByIdAndDelete(captchaID);

  if (!record || record.expiresAt < new Date()) {
    throw new appError('Captcha expired or invalid', 400);
  }

  if (record.answer !== userAnswer.trim().toLowerCase()) {
    throw new appError('Incorrect captcha text', 400);
  }

  return true;
};

module.exports = {
  createCaptcha,
  verifyCaptcha,
};