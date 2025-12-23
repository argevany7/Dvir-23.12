const { handlePaymentConfirmation } = require('./handlers/paymentHandler');

// Mock helpers
function validateAppointmentDetails(analysis) {
    const hasValidDate = analysis.appointmentDateAbsolute || analysis.appointmentDate;
    const isDateValid = hasValidDate &&
        hasValidDate !== 'null' &&
        hasValidDate !== null &&
        hasValidDate !== 'לא נקבע' &&
        String(hasValidDate).trim() !== '';

    const hasValidTime = analysis.appointmentTime &&
        analysis.appointmentTime !== 'null' &&
        analysis.appointmentTime !== null &&
        analysis.appointmentTime !== 'לא נקבעה' &&
        String(analysis.appointmentTime).trim() !== '';

    return !!(isDateValid && hasValidTime);
}

function getSafeDate(value) {
    return value || 'null';
}

function getSafeTime(value) {
    return value || 'null';
}

function formatAppointmentString(date, time) {
    if (time) return `ב${date} בשעה ${time}`;
    return `ב${date}`;
}

async function runDemo() {
    console.log("🛠️ דמו - תרחישי ולידציה מול הלקוח\n");
    console.log("==================================================\n");

    const scenarios = [
        {
            name: "✅ תרחיש 1: הכל תקין (תאריך ושעה מלאים)",
            analysis: {
                appointmentDate: "20.12.2025",
                appointmentTime: "19:30",
                name: "ישראל ישראלי",
                isParentForChild: false
            }
        },
        {
            name: "⚠️ תרחיש 2: חסרה שעה (רק תאריך קיים)",
            analysis: {
                appointmentDate: "20.12.2025",
                appointmentTime: null, // שעה חסרה
                name: "ישראל ישראלי",
                isParentForChild: false
            }
        },
        {
            name: "❌ תרחיש 3: חסר הכל (אין תאריך ואין שעה)",
            analysis: {
                appointmentDate: null, // תאריך חסר
                appointmentTime: null, // שעה חסרה
                name: "ישראל ישראלי",
                isParentForChild: false
            }
        }
    ];

    for (const scenario of scenarios) {
        console.log(`\n${scenario.name}`);
        console.log("----------------------------------------");

        // 1. בדיקת ולידציה
        const isValid = validateAppointmentDetails(scenario.analysis);
        console.log(`🔍 סטטוס ולידציה: ${isValid ? "✅ עבר - מידע מלא" : "🛑 נכשל - מידע חסר"}`);

        // 2. מה קורה בפועל שיקבל הלקוח?
        if (isValid) {
            console.log("\n📩 הודעה שתישלח ללקוח:");
            console.log(`"מעולה! המקום שלך שמור לאימון ${formatAppointmentString(scenario.analysis.appointmentDate, scenario.analysis.appointmentTime)}."`);
            console.log("\n📬 הודעה למנהלים:");
            console.log("✅ נשלח סיכום מלא עם תאריך ושעה.");
        } else {
            console.log("\n⚠️ פעולה נדרשת:");
            if (!scenario.analysis.appointmentDate) {
                console.log("❓ הבוט ישאל: \"באיזה תאריך תרצה להגיע לאימון?\"");
            } else if (!scenario.analysis.appointmentTime) {
                console.log(`❓ הבוט ישאל: \"ראיתי שקבענו ל-${scenario.analysis.appointmentDate}, באיזה שעה תרצה להגיע?\"`);
            }
            console.log("\n🔒 הגנה:");
            console.log("⛔ לא נשלחה הודעת אימון 'null' ללקוח.");
            console.log("⛔ לא נשלח סיכום חסר למנהלים.");
        }
    }
    console.log("\n==================================================");
}

runDemo();
