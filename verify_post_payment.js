const { detectPostPaymentHumanNeed } = require('./utils/gptOptimizer');
const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function runTests() {
    const testCases = [
        { msg: "אני רוצה לבטל את העסקה", expected: true },
        { msg: "איפה זה נמצא? אני לא מוצא", expected: true },
        { msg: "תודה רבה", expected: false },
        { msg: "אני צריך לשנות את התאריך", expected: true },
        { msg: "סבבה נתראה", expected: false }
    ];

    console.log("Starting Tests...");
    for (const test of testCases) {
        console.log(`Testing: "${test.msg}"`);
        const result = await detectPostPaymentHumanNeed(openai, test.msg);
        console.log(`Result: ${JSON.stringify(result)}`);
        const passed = result.requiresHumanIntervention === test.expected;
        console.log(`Passed: ${passed ? '✅' : '❌'}\n`);
    }
}

runTests();
