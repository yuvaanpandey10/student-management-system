import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

const client = new SESv2Client({ region: process.env.AWS_REGION });

// Sends one "new login" email. Never throws: an email problem must not break login.
export const sendLoginAlert = async ({ userAgent }) => {
  const address = process.env.LOGIN_ALERT_EMAIL;

  // Runs only on AWS Lambda and only when the address is configured.
  if (!process.env.AWS_LAMBDA_FUNCTION_NAME || !address) {
    console.log(
      "Login alert skipped: not on Lambda or LOGIN_ALERT_EMAIL not set",
    );
    return;
  }

  try {
    console.log("Login alert: sending email through SES");

    const time = new Date().toISOString();
    const browser =
      typeof userAgent === "string" ? userAgent.slice(0, 200) : "unknown";

    const result = await client.send(
      new SendEmailCommand({
        FromEmailAddress: address,
        Destination: { ToAddresses: [address] },
        Content: {
          Simple: {
            Subject: { Data: "Student Management System: new admin login" },
            Body: {
              Text: {
                Data:
                  `A successful admin login happened.\n\n` +
                  `Time (UTC): ${time}\n` +
                  `Browser: ${browser}\n\n` +
                  `If this was not you, change your password and JWT secret.`,
              },
            },
          },
        },
      }),
    );

    console.log("Login alert accepted by SES, MessageId:", result.MessageId);
  } catch (error) {
    console.error("Login alert email failed:", error.name, error.message);
  }
};
